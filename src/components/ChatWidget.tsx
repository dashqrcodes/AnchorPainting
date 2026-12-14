"use client";
import { useEffect, useRef, useState } from "react";
import { postJSON } from "@/lib/visitor";
import { SITE, telHref } from "@/lib/site";

type Msg = { id: number; sender: "visitor" | "owner"; body: string; created_at: string };
type Session = { threadId: string; token: string };
const KEY = "anchor_chat";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const lastId = msgs.length ? msgs[msgs.length - 1].id : 0;

  useEffect(() => {
    const s = localStorage.getItem(KEY);
    if (s) setSession(JSON.parse(s));
  }, []);

  // Poll for owner replies while open (cheap; no realtime socket needed).
  useEffect(() => {
    if (!open || !session) return;
    let stop = false;
    const tick = async () => {
      try {
        const r = await postJSON<Msg[]>("/api/chat/poll", { ...session, after: lastId });
        if (!stop && r.length) setMsgs((m) => [...m, ...r.filter((x) => !m.some((y) => y.id === x.id))]);
      } catch { /* transient; keep polling */ }
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => { stop = true; clearInterval(t); };
  }, [open, session, lastId]);

  useEffect(() => endRef.current?.scrollIntoView({ block: "end" }), [msgs.length, open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    try {
      if (!session) {
        if (!name.trim()) { setErr("Please add your name."); setBusy(false); return; }
        const r = await postJSON<{ thread_id: string; token: string }>("/api/chat/start", { name, contact, body });
        const s = { threadId: r.thread_id, token: r.token };
        localStorage.setItem(KEY, JSON.stringify(s));
        setSession(s);
      } else {
        const m = await postJSON<Msg>("/api/chat/send", { ...session, body });
        setMsgs((l) => [...l, m]);
      }
      setText("");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-40 flex h-12 items-center gap-2 rounded-full border border-hairline bg-field px-4 text-[15px] font-semibold text-ink min-[520px]:right-[calc(50%-224px)]"
      >
        {open ? "Close" : "Chat with Chavo"}
      </button>
      {open && (
        <div role="dialog" aria-label="Chat with Anchor Painting" className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+152px)] z-40 flex max-h-[60dvh] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[20px] border border-hairline bg-field min-[520px]:right-[calc(50%-224px)]">
          <div className="bg-navy px-4 py-3 text-white">
            <p className="font-semibold">Anchor Painting</p>
            <p className="text-xs text-white/75">We usually reply within 1 business day. In a hurry? <a href={telHref} className="underline">Call {SITE.phoneDisplay}</a></p>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {!session && <p className="rounded-lg bg-cream p-3">Hi! Ask about a project, colors, or a free estimate. Leave a phone or email so we can reach you if you step away.</p>}
            {msgs.map((m) => (
              <p key={m.id} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${m.sender === "visitor" ? "ml-auto bg-navy text-white" : "bg-cream"}`}>{m.body}</p>
            ))}
            {session && msgs.length > 0 && msgs[msgs.length - 1].sender === "visitor" && (
              <p className="text-center text-xs text-black/50">Sent ✓ — we&apos;ll reply here.</p>
            )}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} className="grid gap-2 border-t border-black/10 p-3">
            {!session && (
              <div className="grid grid-cols-2 gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Name" aria-label="Name" className="min-h-11 rounded-lg border border-black/15 px-3" />
                <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} placeholder="Phone or email" aria-label="Phone or email" className="min-h-11 rounded-lg border border-black/15 px-3" />
              </div>
            )}
            <div className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Type a message…" aria-label="Message" className="min-h-11 flex-1 rounded-lg border border-black/15 px-3" />
              <button disabled={busy} className="min-h-11 rounded-full bg-navy px-4 font-semibold text-white disabled:opacity-60">Send</button>
            </div>
            {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
          </form>
        </div>
      )}
    </>
  );
}
