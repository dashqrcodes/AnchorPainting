-- Anchor Painting — lives inside the DASH-webapp project, fully namespaced.
-- Isolation model:
--   * every table is prefixed anchor_ and has RLS on with NO policies + grants revoked
--     from anon/authenticated -> the Anchor app can never select/insert directly.
--   * the Anchor app only holds the public (anon) key and calls anchor_* SECURITY DEFINER
--     functions, which touch nothing but anchor_* tables.
--   * owner/admin functions require an admin key whose sha256 lives in anchor_settings.
--   * photos live in their own bucket (anchor-photos); anon may only INSERT into a
--     short-lived path issued by an admin function. Nothing outside that bucket is affected.

create table public.anchor_settings (k text primary key, v text not null);

create table public.anchor_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  service text not null default 'interior' check (service in ('interior','exterior','commercial','cabinets','other')),
  city text not null default '' check (char_length(city) <= 80),
  before_path text,
  after_path text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on public.anchor_projects (created_at desc) where deleted_at is null;

create table public.anchor_likes (
  project_id uuid not null references public.anchor_projects(id),
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  created_at timestamptz not null default now(),
  primary key (project_id, visitor_id)
);

create table public.anchor_comments (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.anchor_projects(id),
  visitor_id text not null,
  name text not null check (char_length(name) between 1 and 60),
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.anchor_comments (project_id, created_at);

create table public.anchor_threads (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null,
  visitor_name text not null check (char_length(visitor_name) between 1 and 60),
  contact text not null default '' check (char_length(contact) <= 120),
  owner_unread int not null default 0,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table public.anchor_messages (
  id bigint generated always as identity primary key,
  thread_id uuid not null references public.anchor_threads(id),
  sender text not null check (sender in ('visitor','owner')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.anchor_messages (thread_id, id);

create table public.anchor_bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (char_length(phone) between 7 and 30),
  email text not null default '' check (char_length(email) <= 120),
  address text not null default '' check (char_length(address) <= 200),
  service text not null default 'interior',
  preferred_date date,
  preferred_time text not null default '' check (char_length(preferred_time) <= 40),
  notes text not null default '' check (char_length(notes) <= 2000),
  status text not null default 'new' check (status in ('new','confirmed','done','cancelled')),
  created_at timestamptz not null default now()
);

create table public.anchor_upload_tickets (
  prefix text primary key,
  expires_at timestamptz not null
);

-- Lock every anchor table down: RLS on, no policies, no grants.
do $$
declare t text;
begin
  foreach t in array array['anchor_settings','anchor_projects','anchor_likes','anchor_comments',
    'anchor_threads','anchor_messages','anchor_bookings','anchor_upload_tickets'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------- helpers ----------
create function public.anchor_hash(p text) returns text
language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(p,'UTF8')),'hex') $$;

create function public.anchor_is_admin(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_key is not null and char_length(p_key) >= 32 and exists(
    select 1 from public.anchor_settings where k = 'admin_key_hash' and v = public.anchor_hash(p_key)), false)
$$;

create function public.anchor_require_admin(p_key text) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.anchor_is_admin(p_key) then raise exception 'not authorized' using errcode = '42501'; end if;
end $$;

create function public.anchor_project_json(p public.anchor_projects) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'title', p.title, 'description', p.description,
    'service', p.service, 'city', p.city, 'before_path', p.before_path, 'after_path', p.after_path,
    'created_at', p.created_at,
    'likes', (select count(*) from public.anchor_likes l where l.project_id = p.id),
    'comments', (select count(*) from public.anchor_comments c where c.project_id = p.id and not c.hidden))
$$;

-- ---------- public (visitor) API ----------
create function public.anchor_list_projects() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.anchor_project_json(p) order by p.created_at desc), '[]'::jsonb)
  from public.anchor_projects p where p.deleted_at is null
$$;

create function public.anchor_get_project(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.anchor_project_json(p) || jsonb_build_object('comment_list', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'body', c.body, 'created_at', c.created_at) order by c.created_at)
      from public.anchor_comments c where c.project_id = p.id and not c.hidden), '[]'::jsonb))
  from public.anchor_projects p where p.slug = p_slug and p.deleted_at is null
$$;

create function public.anchor_toggle_like(p_project uuid, p_visitor text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_liked boolean;
begin
  if p_visitor is null or char_length(p_visitor) not between 8 and 64 then raise exception 'bad visitor'; end if;
  if not exists (select 1 from public.anchor_projects where id = p_project and deleted_at is null) then raise exception 'not found'; end if;
  delete from public.anchor_likes where project_id = p_project and visitor_id = p_visitor;
  if found then v_liked := false;
  else insert into public.anchor_likes(project_id, visitor_id) values (p_project, p_visitor); v_liked := true; end if;
  return jsonb_build_object('liked', v_liked, 'likes', (select count(*) from public.anchor_likes where project_id = p_project));
end $$;

create function public.anchor_add_comment(p_project uuid, p_visitor text, p_name text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.anchor_comments;
begin
  if p_visitor is null or char_length(p_visitor) not between 8 and 64 then raise exception 'bad visitor'; end if;
  if (select count(*) from public.anchor_comments where visitor_id = p_visitor and created_at > now() - interval '10 minutes') >= 5
    then raise exception 'slow down' using errcode = 'P0429'; end if;
  if not exists (select 1 from public.anchor_projects where id = p_project and deleted_at is null) then raise exception 'not found'; end if;
  insert into public.anchor_comments(project_id, visitor_id, name, body)
    values (p_project, p_visitor, btrim(p_name), btrim(p_body)) returning * into r;
  return jsonb_build_object('id', r.id, 'name', r.name, 'body', r.body, 'created_at', r.created_at);
end $$;

create function public.anchor_start_thread(p_name text, p_contact text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
        v_id uuid;
begin
  if (select count(*) from public.anchor_threads where created_at > now() - interval '1 minute') >= 20
    then raise exception 'busy' using errcode = 'P0429'; end if;
  insert into public.anchor_threads(token_hash, visitor_name, contact, owner_unread)
    values (public.anchor_hash(v_token), btrim(p_name), btrim(coalesce(p_contact,'')), 1) returning id into v_id;
  insert into public.anchor_messages(thread_id, sender, body) values (v_id, 'visitor', btrim(p_body));
  return jsonb_build_object('thread_id', v_id, 'token', v_token);
end $$;

create function public.anchor_thread_ok(p_thread uuid, p_token text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.anchor_threads where id = p_thread and token_hash = public.anchor_hash(coalesce(p_token,'')))
$$;

create function public.anchor_thread_send(p_thread uuid, p_token text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.anchor_messages;
begin
  if not public.anchor_thread_ok(p_thread, p_token) then raise exception 'not authorized' using errcode = '42501'; end if;
  if (select count(*) from public.anchor_messages where thread_id = p_thread and sender = 'visitor' and created_at > now() - interval '1 minute') >= 10
    then raise exception 'slow down' using errcode = 'P0429'; end if;
  insert into public.anchor_messages(thread_id, sender, body) values (p_thread, 'visitor', btrim(p_body)) returning * into r;
  update public.anchor_threads set owner_unread = owner_unread + 1, last_message_at = now() where id = p_thread;
  return to_jsonb(r) - 'thread_id';
end $$;

create function public.anchor_thread_get(p_thread uuid, p_token text, p_after bigint default 0) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.anchor_thread_ok(p_thread, p_token) then raise exception 'not authorized' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'sender', sender, 'body', body, 'created_at', created_at) order by id)
    from public.anchor_messages where thread_id = p_thread and id > coalesce(p_after,0)), '[]'::jsonb);
end $$;

create function public.anchor_create_booking(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if (select count(*) from public.anchor_bookings where created_at > now() - interval '1 minute') >= 20
    then raise exception 'busy' using errcode = 'P0429'; end if;
  insert into public.anchor_bookings(name, phone, email, address, service, preferred_date, preferred_time, notes)
  values (btrim(p->>'name'), btrim(p->>'phone'), btrim(coalesce(p->>'email','')), btrim(coalesce(p->>'address','')),
          coalesce(p->>'service','interior'), nullif(p->>'preferred_date','')::date,
          coalesce(p->>'preferred_time',''), coalesce(p->>'notes',''))
  returning id into v_id;
  return jsonb_build_object('id', v_id);
end $$;

-- ---------- owner (admin) API ----------
create function public.anchor_admin_check(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$ select public.anchor_is_admin(p_key) $$;

create function public.anchor_admin_upload_ticket(p_key text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_prefix text := 'p/' || gen_random_uuid()::text || '/';
begin
  perform public.anchor_require_admin(p_key);
  delete from public.anchor_upload_tickets where expires_at < now();
  insert into public.anchor_upload_tickets(prefix, expires_at) values (v_prefix, now() + interval '15 minutes');
  return v_prefix;
end $$;

create function public.anchor_upload_allowed(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.anchor_upload_tickets t
    where t.expires_at > now() and p_name like t.prefix || '%' and p_name !~ '\.\.')
$$;

create function public.anchor_admin_save_project(p_key text, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.anchor_projects; v_slug text;
begin
  perform public.anchor_require_admin(p_key);
  if p ? 'id' and nullif(p->>'id','') is not null then
    update public.anchor_projects set
      title = coalesce(p->>'title', title), description = coalesce(p->>'description', description),
      service = coalesce(p->>'service', service), city = coalesce(p->>'city', city),
      before_path = coalesce(p->>'before_path', before_path), after_path = coalesce(p->>'after_path', after_path)
    where id = (p->>'id')::uuid returning * into r;
  else
    v_slug := trim(both '-' from regexp_replace(lower(coalesce(p->>'title','project') || '-' || coalesce(p->>'city','')), '[^a-z0-9]+', '-', 'g'));
    v_slug := left(v_slug, 60) || '-' || substr(replace(gen_random_uuid()::text,'-',''),1,5);
    insert into public.anchor_projects(slug, title, description, service, city, before_path, after_path)
    values (v_slug, btrim(p->>'title'), coalesce(p->>'description',''), coalesce(p->>'service','interior'),
            coalesce(p->>'city',''), nullif(p->>'before_path',''), p->>'after_path')
    returning * into r;
  end if;
  return public.anchor_project_json(r);
end $$;

create function public.anchor_admin_delete_project(p_key text, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.anchor_require_admin(p_key);
  update public.anchor_projects set deleted_at = now() where id = p_id;  -- soft delete
end $$;

create function public.anchor_admin_hide_comment(p_key text, p_id bigint, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.anchor_require_admin(p_key);
  update public.anchor_comments set hidden = p_hidden where id = p_id;
end $$;

create function public.anchor_admin_inbox(p_key text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.anchor_require_admin(p_key);
  return jsonb_build_object(
    'threads', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'visitor_name', t.visitor_name, 'contact', t.contact,
        'owner_unread', t.owner_unread, 'last_message_at', t.last_message_at,
        'last', (select body from public.anchor_messages m where m.thread_id = t.id order by id desc limit 1))
        order by t.last_message_at desc) from (select * from public.anchor_threads order by last_message_at desc limit 200) t), '[]'::jsonb),
    'bookings', coalesce((select jsonb_agg(to_jsonb(b) order by b.created_at desc)
        from (select * from public.anchor_bookings order by created_at desc limit 200) b), '[]'::jsonb),
    'comments', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'body', c.body, 'hidden', c.hidden,
        'created_at', c.created_at, 'project', p.title, 'slug', p.slug) order by c.created_at desc)
        from (select * from public.anchor_comments order by created_at desc limit 100) c
        join public.anchor_projects p on p.id = c.project_id), '[]'::jsonb));
end $$;

create function public.anchor_admin_thread(p_key text, p_thread uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.anchor_require_admin(p_key);
  update public.anchor_threads set owner_unread = 0 where id = p_thread;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'sender', sender, 'body', body, 'created_at', created_at) order by id)
    from public.anchor_messages where thread_id = p_thread), '[]'::jsonb);
end $$;

create function public.anchor_admin_reply(p_key text, p_thread uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.anchor_require_admin(p_key);
  insert into public.anchor_messages(thread_id, sender, body) values (p_thread, 'owner', btrim(p_body));
  update public.anchor_threads set last_message_at = now(), owner_unread = 0 where id = p_thread;
end $$;

create function public.anchor_admin_booking_status(p_key text, p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.anchor_require_admin(p_key);
  update public.anchor_bookings set status = p_status where id = p_id;
end $$;

-- Function grants: nothing by default, then only the API surface to anon.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig, p.proname from pg_proc p
           where p.pronamespace = 'public'::regnamespace and p.proname like 'anchor\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('anchor_list_projects','anchor_get_project','anchor_toggle_like','anchor_add_comment',
      'anchor_start_thread','anchor_thread_send','anchor_thread_get','anchor_create_booking',
      'anchor_admin_check','anchor_admin_upload_ticket','anchor_admin_save_project','anchor_admin_delete_project',
      'anchor_admin_hide_comment','anchor_admin_inbox','anchor_admin_thread','anchor_admin_reply',
      'anchor_admin_booking_status','anchor_upload_allowed') then
      execute format('grant execute on function %s to anon', f.sig);
    end if;
  end loop;
end $$;

-- ---------- storage: own bucket, ticketed anon uploads only ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('anchor-photos', 'anchor-photos', true, 10485760, array['image/jpeg','image/webp','image/png'])
on conflict (id) do nothing;

create policy "anchor_photos_ticketed_insert" on storage.objects for insert to anon
  with check (bucket_id = 'anchor-photos' and public.anchor_upload_allowed(name));
