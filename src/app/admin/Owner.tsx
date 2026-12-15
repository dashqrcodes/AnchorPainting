"use client";
import { useCallback, useEffect, useState } from "react";
import { postJSON } from "@/lib/visitor";

type Booking = { id: string; name: string; phone: string; service: string; status: string; created_at: string; notes?: string };
type Inbox = { bookings: Booking[] };

/** Resize to max 1600px and re-encode as WebP in the browser: smaller uploads, and strips EXIF/GPS. */
async function toWebp(file: File, max = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not read that photo."))), "image/webp", 0.82));
}

const btn = "flex min-h-14 w-full items-center justify-center rounded-[14px] bg-navy text-[19px] font-bold text-white disabled:opacity-50";
const field = "min-h-14 w-full rounded-[14px] border border-[#d2d2d7] bg-field px-4 text-[17px] focus:border-ink focus:outline-none";

export function Owner({ supabaseUrl, anonKey }: { supabaseUrl: string; anonKey: string }) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [inbox, setInbox] = useState<Inbox | null>(null);

  const load = useCallback(async () => {
    try { setInbox(await postJSON<Inbox>("/api/admin/inbox", {})); setAuthed(true); } catch { setAuthed(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (authed === null) return <p className="px-4 py-10 text-ink-2">Loading…</p>;
  if (!authed) return <Login onDone={load} />;
  return (
    <div className="grid gap-10 px-4 py-6">
      <Upload supabaseUrl={supabaseUrl} anonKey={anonKey} />
      <section>
        <h2 className="headline text-[26px]">Estimate requests</h2>
        {!inbox?.bookings.length ? <p className="pt-2 text-ink-2">None yet.</p> : (
          <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
            {inbox.bookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <a href={`tel:${b.phone}`} className="text-[17px] font-semibold underline">{b.phone}</a>
                  <p className="text-[15px] text-ink-2">{b.service} · {new Date(b.created_at).toLocaleDateString()}</p>
                  {b.notes && <p className="text-[14px] text-ink-2">{b.notes}</p>}
                </div>
                <select
                  value={b.status}
                  onChange={async (e) => { await postJSON("/api/admin/booking", { id: b.id, status: e.target.value }); load(); }}
                  className="min-h-11 rounded-full border border-hairline bg-surface px-3 text-[15px]"
                  aria-label="Status"
                >
                  {["new", "confirmed", "done", "cancelled"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </li>
            ))}
          </ul>
        )}
      </section>
      <a href="/admin/openai-guide" className="flex min-h-14 items-center justify-center rounded-[14px] border border-[#d2d2d7] bg-field text-[17px] font-semibold">⚙️ Set up your AI account (10 min)</a>
      <button onClick={async () => { await postJSON("/api/admin/logout", {}); setAuthed(false); }} className="text-[15px] text-ink-2 underline">Log out</button>
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="grid gap-3 px-4 py-10"
      onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr("");
        try { await postJSON("/api/admin/login", { password: pw }); onDone(); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
      }}
    >
      <h1 className="headline text-[32px]">Owner login</h1>
      <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className={field} aria-label="Password" />
      <button disabled={!pw || busy} className={btn}>{busy ? "…" : "Log in"}</button>
      <p className="min-h-6 text-[15px] text-red-700" role="alert">{err}</p>
    </form>
  );
}

function Pick({ label, file, set }: { label: string; file: File | null; set: (f: File | null) => void }) {
  const url = file ? URL.createObjectURL(file) : null;
  return (
    <label className="relative grid aspect-[4/5] cursor-pointer place-items-center overflow-hidden rounded-[14px] border border-dashed border-[#d2d2d7] bg-field text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="px-2 text-[17px] font-semibold">📷<br />{label}</span>}
      <span className="absolute left-2 top-2 rounded bg-black/65 px-2 py-0.5 text-xs font-bold text-white">{label.toUpperCase()}</span>
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => set(e.target.files?.[0] ?? null)} />
    </label>
  );
}

function Upload({ supabaseUrl, anonKey }: { supabaseUrl: string; anonKey: string }) {
  const [before, setBefore] = useState<File | null>(null);
  const [after, setAfter] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [service, setService] = useState("interior");
  const [state, setState] = useState("");
  const [err, setErr] = useState("");

  async function put(path: string, blob: Blob) {
    const r = await fetch(`${supabaseUrl}/storage/v1/object/anchor-photos/${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${anonKey}`, apikey: anonKey, "Content-Type": "image/webp" },
      body: blob,
    });
    if (!r.ok) throw new Error("Photo upload failed. Try again.");
  }

  async function save() {
    if (!after) return;
    setErr("");
    try {
      setState("Preparing photos…");
      const [b, a] = await Promise.all([before ? toWebp(before) : null, toWebp(after)]);
      const { prefix } = await postJSON<{ prefix: string }>("/api/admin/ticket", {});
      setState("Uploading…");
      await Promise.all([b && put(`${prefix}before.webp`, b), put(`${prefix}after.webp`, a)]);
      setState("Saving…");
      await postJSON("/api/admin/project", {
        title: title || "Recent project", service,
        before_path: b ? `${prefix}before.webp` : "", after_path: `${prefix}after.webp`,
      });
      setBefore(null); setAfter(null); setTitle("");
      setState("Posted ✓ It's live on the site.");
    } catch (x) { setErr((x as Error).message); setState(""); }
  }

  return (
    <section className="grid gap-3">
      <h1 className="headline text-[32px]">Post a job</h1>
      <div className="grid grid-cols-2 gap-2">
        <Pick label="Before" file={before} set={setBefore} />
        <Pick label="After" file={after} set={setAfter} />
      </div>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional), e.g. Kitchen in Torrance" className={field} aria-label="Title" />
      <div className="flex flex-wrap gap-2">
        {["interior", "exterior", "commercial", "cabinets"].map((s) => (
          <button key={s} type="button" aria-pressed={service === s} onClick={() => setService(s)}
            className={`min-h-11 rounded-full border px-[18px] text-[16px] capitalize ${service === s ? "border-navy bg-navy text-white" : "border-[#d6d3cc] bg-surface"}`}>{s}</button>
        ))}
      </div>
      <button onClick={save} disabled={!after || (!!state && !state.startsWith("Posted"))} className={btn}>Post to website</button>
      <p className="min-h-6 text-[15px] text-ink-2" role="status">{err ? <span className="text-red-700">{err}</span> : state}</p>
    </section>
  );
}
