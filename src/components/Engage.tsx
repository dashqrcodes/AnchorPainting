"use client";
import { useEffect, useState } from "react";
import { postJSON, visitorId } from "@/lib/visitor";

export function LikeButton({ projectId, initial }: { projectId: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const [liked, setLiked] = useState(false);
  useEffect(() => {
    setLiked(localStorage.getItem(`anchor_like_${projectId}`) === "1");
  }, [projectId]);

  async function toggle() {
    const next = !liked; // optimistic
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    try {
      const r = await postJSON<{ liked: boolean; likes: number }>("/api/like", { projectId, visitorId: visitorId() });
      setLiked(r.liked);
      setCount(r.likes);
      localStorage.setItem(`anchor_like_${projectId}`, r.liked ? "1" : "0");
    } catch {
      setLiked(!next);
      setCount((c) => c + (next ? -1 : 1));
    }
  }
  return (
    <button onClick={toggle} aria-pressed={liked} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-black/5">
      <span aria-hidden className={liked ? "text-red-500" : ""}>{liked ? "♥" : "♡"}</span>
      {count} <span className="sr-only">likes</span>
    </button>
  );
}

export function ShareButton({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try { await navigator.share({ title, text: `${title} — Anchor Painting`, url }); } catch { /* user cancelled */ }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button onClick={share} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-black/5">
      <span aria-hidden>↗</span>{copied ? "Link copied ✓" : "Share"}
    </button>
  );
}

type C = { id: number; name: string; body: string; created_at: string };

export function Comments({ projectId, initial }: { projectId: string; initial: C[] }) {
  const [list, setList] = useState(initial);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!name.trim() || !body.trim()) return setErr("Add your name and a comment.");
    setBusy(true);
    try {
      const c = await postJSON<C>("/api/comment", { projectId, visitorId: visitorId(), name, body });
      setList((l) => [...l, c]);
      setBody("");
      localStorage.setItem("anchor_name", name);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => setName(localStorage.getItem("anchor_name") || ""), []);

  return (
    <section aria-labelledby="comments-h" className="mt-8">
      <h2 id="comments-h" className="text-xl font-bold">Comments ({list.length})</h2>
      <ul className="mt-4 space-y-3">
        {list.length === 0 && <li className="text-sm text-black/60">Be the first to comment on this project.</li>}
        {list.map((c) => (
          <li key={c.id} className="rounded-lg bg-white p-3 shadow-sm">
            <p className="text-sm font-semibold">{c.name} <span className="font-normal text-black/50">· {new Date(c.created_at).toLocaleDateString()}</span></p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="mt-4 grid gap-2 rounded-xl bg-white p-4 shadow-sm">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Your name" aria-label="Your name" className="min-h-11 rounded-lg border border-black/15 px-3" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={3} placeholder="What do you think?" aria-label="Comment" className="rounded-lg border border-black/15 px-3 py-2" />
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="min-h-11 rounded-lg bg-navy font-semibold text-white disabled:opacity-60">{busy ? "Posting…" : "Post comment"}</button>
      </form>
    </section>
  );
}
