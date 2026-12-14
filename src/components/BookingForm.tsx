"use client";
import { useEffect, useState } from "react";
import { postJSON } from "@/lib/visitor";
import { SITE, telHref } from "@/lib/site";

export function BookingForm({ defaultService = "interior" }: { defaultService?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const [today, setToday] = useState<string | undefined>();
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.website) return; // honeypot
    setState("busy");
    try {
      await postJSON("/api/book", f);
      setState("done");
    } catch (e) {
      setErr((e as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="border border-hairline bg-field p-8 text-center">
        <p className="font-serif text-[40px] text-brush">✓</p>
        <p className="headline mt-2 text-[26px]">Request received.</p>
        <p className="mt-2 text-black/70">We&apos;ll call you within 1 business day to confirm your free estimate.</p>
        <a href={telHref} className="mt-4 inline-block font-semibold text-navy underline">Need it sooner? Call {SITE.phoneDisplay}</a>
      </div>
    );
  }

  const field = "min-h-14 w-full rounded-[14px] border border-[#d2d2d7] bg-field px-4 focus:border-ink focus:outline-none";
  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="grid gap-1 text-sm font-medium">Name<input name="name" required maxLength={80} autoComplete="name" className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">Phone<input name="phone" required type="tel" inputMode="tel" maxLength={30} autoComplete="tel" className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">Email (optional)<input name="email" type="email" maxLength={120} autoComplete="email" className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">Project address / city<input name="address" maxLength={200} autoComplete="street-address" className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">Service
        <select name="service" defaultValue={defaultService} className={field}>
          <option value="interior">Interior painting</option>
          <option value="exterior">Exterior painting</option>
          <option value="commercial">Commercial painting</option>
          <option value="cabinets">Cabinets</option>
          <option value="other">Other</option>
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-sm font-medium">Preferred day<input name="preferred_date" type="date" min={today} className={field} /></label>
        <label className="grid gap-1 text-sm font-medium">Time
          <select name="preferred_time" className={field} defaultValue="Morning">
            <option>Morning</option><option>Afternoon</option><option>Evening</option><option>Anytime</option>
          </select>
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium">Tell us about the project (optional)
        <textarea name="notes" rows={3} maxLength={2000} className="w-full rounded-[14px] border border-[#d2d2d7] bg-field px-4 py-3 focus:border-ink focus:outline-none" placeholder="Rooms, colors, timeline…" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <button disabled={state === "busy"} className="min-h-14 rounded-[14px] bg-navy text-[19px] font-bold text-white active:bg-navy-pressed disabled:opacity-60">
        {state === "busy" ? "Sending…" : "Book my free estimate"}
      </button>
      <p className="text-center text-xs text-black/60">No obligation. We&apos;ll confirm the time by phone.</p>
    </form>
  );
}
