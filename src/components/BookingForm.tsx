"use client";
import { useState } from "react";
import { postJSON } from "@/lib/visitor";
import { SITE, telHref } from "@/lib/site";

const CHOICES = [
  ["interior", "Interior"],
  ["exterior", "Exterior"],
  ["commercial", "Commercial"],
  ["cabinets", "Cabinets"],
] as const;

/** Two-step quick estimate (dashmemories "one pill input" pattern): tap a service, type a phone, done. */
export function BookingForm({ defaultService }: { defaultService?: string }) {
  const [service, setService] = useState<string | null>(defaultService ?? null);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const digits = phone.replace(/\D/g, "");
  const valid = digits.length >= 10;

  function format(v: string) {
    const d = v.replace(/\D/g, "").slice(0, 11);
    const x = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
    if (x.length < 4) return x;
    if (x.length < 7) return `(${x.slice(0, 3)}) ${x.slice(3)}`;
    return `(${x.slice(0, 3)}) ${x.slice(3, 6)}-${x.slice(6, 10)}`;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return setErr("Enter a 10-digit phone number.");
    setErr("");
    setState("busy");
    try {
      await postJSON("/api/book", { name: "Website visitor", phone, service: service ?? "other" });
      setState("done");
    } catch (e) {
      setErr((e as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="border-y border-hairline py-6">
        <p className="headline text-[26px]">Got it — Chavo will call you.</p>
        <p className="mt-1 text-[17px] text-ink-2">Usually within 1 business day. Need it sooner?</p>
        <a href={telHref} className="mt-4 flex min-h-14 items-center justify-center rounded-[14px] bg-navy text-[19px] font-bold text-white">
          Call {SITE.phoneDisplay}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <fieldset>
        <legend className="pb-3 text-[19px]">What can we paint for you?</legend>
        <div className="flex flex-wrap gap-2">
          {CHOICES.map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={service === v}
              onClick={() => setService(v)}
              className={`inline-flex min-h-11 items-center rounded-full border px-[18px] text-[16px] font-medium ${
                service === v ? "border-navy bg-navy text-white" : "border-[#d6d3cc] bg-surface text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={service ? "" : "pointer-events-none opacity-40"} aria-hidden={!service}>
        <label htmlFor="est-phone" className="block pb-3 text-[19px]">Your phone number</label>
        <div className="flex min-h-14 items-center gap-1 rounded-[28px] border border-[#d2d2d7] bg-field py-[5px] pr-[5px] pl-4 focus-within:border-ink">
          <input
            id="est-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(310) 555-0123"
            value={phone}
            onChange={(e) => setPhone(format(e.target.value))}
            disabled={!service}
            className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink-2/60"
          />
          <button
            type="submit"
            disabled={!valid || state === "busy"}
            aria-label="Request free estimate"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-[20px] text-white active:scale-[.94] disabled:bg-hairline disabled:text-ink-2"
          >
            {state === "busy" ? "…" : "→"}
          </button>
        </div>
        <p className="min-h-6 pt-2 text-[15px] text-ink-2" role={err ? "alert" : undefined}>
          {err || "Free and no obligation. We'll call to set a time."}
        </p>
      </div>
    </form>
  );
}
