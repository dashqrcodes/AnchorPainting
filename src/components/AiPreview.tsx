"use client";
import { useEffect, useState } from "react";
import { BeforeAfterCycle } from "@/components/BeforeAfterCycle";
import type { Quote } from "@/lib/quote";
import { postJSON } from "@/lib/visitor";

const STEPS = ["Reading your photo…", "Prepping the walls…", "Painting…", "Final touches…"];

/** Downscale to ≤1024px JPEG in the browser: fits upload limits and strips EXIF/GPS. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not read that photo."))), "image/jpeg", 0.85));
}

export function AiPreview() {
  const [before, setBefore] = useState<string | null>(null);
  const [after, setAfter] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 9000);
    return () => clearInterval(t);
  }, [busy]);

  async function go(file: File) {
    setErr(""); setAfter(null); setQuote(null); setStep(0); setBusy(true);
    try {
      const blob = await shrink(file);
      setBefore(URL.createObjectURL(blob));
      const fd = new FormData(); fd.append("photo", blob, "photo.jpg");
      const r = await fetch("/api/ai-preview", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      setAfter(j.image);
      setQuote(j.quote ?? null);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <section className="px-4 pt-1">
      <h1 className="headline text-[32px]">See your project and what it can cost</h1>
      <p className="pt-1 pb-4 text-[17px] text-ink-2">Upload a photo. AI shows you the after and an instant ballpark price.</p>

      {after && before ? (
        <div className="-mx-4">
          <BeforeAfterCycle before={before} after={after} alt="Your space" aspect="4 / 5" interval={2500} note="AI preview · actual results vary" />
          {quote && (
            <div className="mx-4 mt-4 border-y border-hairline py-4">
              <p className="text-[15px] text-ink-2">Instant ballpark estimate</p>
              <p className="headline text-[32px]">${quote.low.toLocaleString()} – ${quote.high.toLocaleString()}</p>
              <p className="pt-1 text-[15px] text-ink-2">{quote.summary} · {quote.kind} · ~{quote.area_sqft.toLocaleString()} sq ft · {quote.condition} condition</p>
              <p className="pt-2 text-[13px] text-ink-2">AI estimate from one photo, based on typical Los Angeles rates. Your exact price comes from Chavo&apos;s free estimate.</p>
              <p className="pt-3 text-[15px]">
                <span className="font-semibold">💳 Financing available.</span>{" "}
                {process.env.NEXT_PUBLIC_FINANCING_URL
                  ? <a href={process.env.NEXT_PUBLIC_FINANCING_URL} target="_blank" rel="noreferrer" className="underline">Check your monthly options</a>
                  : <span className="text-ink-2">Ask Chavo about monthly payments.</span>}
              </p>
              <LeadBox quote={quote} />
            </div>
          )}
        </div>
      ) : before ? (
        <div className="relative -mx-4 aspect-[4/5] overflow-hidden bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before} alt="Your photo" className={`h-full w-full object-cover ${busy ? "opacity-60" : ""}`} />
          {busy && (
            <div className="absolute inset-x-4 bottom-4 rounded-[14px] bg-black/65 px-4 py-3 text-white" role="status" aria-live="polite">
              <p className="text-[17px] font-semibold">{STEPS[step]}</p>
              <p className="text-[13px] opacity-80">Usually about 30–60 seconds</p>
            </div>
          )}
        </div>
      ) : null}

      <label className={`mt-4 flex min-h-14 cursor-pointer items-center justify-center rounded-[14px] border border-[#d2d2d7] bg-field text-[17px] font-semibold ${busy ? "pointer-events-none opacity-50" : ""}`}>
        📷 {before ? "Try another photo" : "Upload a photo"}
        <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) go(f); }} />
      </label>
      <p className="min-h-6 pt-2 text-[13px] text-ink-2" role={err ? "alert" : undefined}>
        {err ? <span className="text-red-700">{err}</span> : "Your photo is only used to make the preview — we don't save it."}
      </p>
    </section>
  );
}

function LeadBox({ quote }: { quote: Quote }) {
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const valid = phone.replace(/\D/g, "").length >= 10;
  if (state === "done") return <p className="headline pt-4 text-[22px]" role="status">Got it — Chavo will call you.</p>;
  return (
    <form
      className="pt-4"
      onSubmit={async (e) => {
        e.preventDefault(); if (!valid) return setErr("Enter a 10-digit phone number.");
        setState("busy"); setErr("");
        try {
          await postJSON("/api/book", {
            name: "AI preview lead", phone, service: quote.kind,
            notes: `AI quote $${quote.low.toLocaleString()}–$${quote.high.toLocaleString()} · ${quote.summary}`,
          });
          setState("done");
        } catch (x) { setErr((x as Error).message); setState("idle"); }
      }}
    >
      <label htmlFor="lead-phone" className="block pb-2 text-[17px] font-semibold">Want Chavo to call you about this price?</label>
      <div className="flex min-h-14 items-center gap-1 rounded-[28px] border border-[#d2d2d7] bg-field py-[5px] pr-[5px] pl-4 focus-within:border-ink">
        <input id="lead-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Your phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[17px] outline-none" />
        <button type="submit" disabled={!valid || state === "busy"} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-[20px] text-white disabled:bg-hairline disabled:text-ink-2">{state === "busy" ? "…" : "→"}</button>
      </div>
      {err && <p className="pt-2 text-[14px] text-red-700" role="alert">{err}</p>}
    </form>
  );
}
