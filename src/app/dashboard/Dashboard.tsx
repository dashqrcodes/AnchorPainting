"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { postJSON } from "@/lib/visitor";

const field = "min-h-12 w-full rounded-[12px] border border-[#d2d2d7] bg-field px-3 text-[17px] focus:border-ink focus:outline-none";
const card = "border-y border-hairline bg-field px-4 py-5";
const money = (n: number) => `$${Math.round(n).toLocaleString()}`;

function Num({ label, value, set, step = 1, suffix }: { label: string; value: number; set: (n: number) => void; step?: number; suffix?: string }) {
  return (
    <label className="grid gap-1 text-[14px] text-ink-2">
      {label}
      <div className="relative">
        <input type="number" inputMode="decimal" min={0} step={step} value={Number.isFinite(value) ? value : ""} onChange={(e) => set(Math.max(0, parseFloat(e.target.value) || 0))} className={field} />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[14px]">{suffix}</span>}
      </div>
    </label>
  );
}

function Calculator() {
  const [mode, setMode] = useState<"room" | "sqft">("room");
  const [L, setL] = useState(14), [W, setW] = useState(12), [H, setH] = useState(8);
  const [ceiling, setCeiling] = useState(true);
  const [sqft, setSqft] = useState(2000);
  const [coats, setCoats] = useState(2);
  const [prep, setPrep] = useState(1.1);
  const [coverage, setCoverage] = useState(350);
  const [gal, setGal] = useState(55);
  const [rate, setRate] = useState(175);
  const [labor, setLabor] = useState(55);
  const [markup, setMarkup] = useState(20);

  const walls = mode === "room" ? 2 * (L + W) * H - 21 * 1 - 15 * 2 /* 1 door, 2 windows */ : sqft;
  const area = Math.max(0, walls + (mode === "room" && ceiling ? L * W : 0));
  const gallons = Math.ceil((area * coats) / Math.max(coverage, 1));
  const hours = ((area * coats) / Math.max(rate, 1)) * prep;
  const materials = gallons * gal * 1.15; // +15% sundries: tape, plastic, caulk, patch
  const cost = materials + hours * labor;
  const price = cost * (1 + markup / 100);

  return (
    <section className={card}>
      <h2 className="headline text-[26px]">Estimate calculator</h2>
      <div className="mt-3 flex gap-2">
        {(["room", "sqft"] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`min-h-11 rounded-full border px-4 text-[15px] ${mode === m ? "border-navy bg-navy text-white" : "border-[#d6d3cc] bg-surface"}`}>
            {m === "room" ? "Room (L × W × H)" : "Total sq ft"}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {mode === "room" ? (<>
          <Num label="Length" value={L} set={setL} suffix="ft" /><Num label="Width" value={W} set={setW} suffix="ft" /><Num label="Height" value={H} set={setH} suffix="ft" />
        </>) : <div className="col-span-3"><Num label="Paintable surface" value={sqft} set={setSqft} suffix="sq ft" /></div>}
      </div>
      {mode === "room" && (
        <label className="mt-2 flex min-h-11 items-center gap-2 text-[15px]"><input type="checkbox" checked={ceiling} onChange={(e) => setCeiling(e.target.checked)} className="h-5 w-5" /> Include ceiling</label>
      )}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Num label="Coats" value={coats} set={setCoats} />
        <label className="grid gap-1 text-[14px] text-ink-2">Prep / condition
          <select value={prep} onChange={(e) => setPrep(+e.target.value)} className={field}>
            <option value={1}>Good</option><option value={1.1}>Fair (+10%)</option><option value={1.3}>Poor (+30%)</option>
          </select>
        </label>
      </div>
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-2 text-[15px] font-semibold">Your rates (tap to edit)</summary>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Num label="Coverage" value={coverage} set={setCoverage} suffix="sf/gal" />
          <Num label="Paint price" value={gal} set={setGal} suffix="/gal" />
          <Num label="Production" value={rate} set={setRate} suffix="sf/hr" />
          <Num label="Labor rate" value={labor} set={setLabor} suffix="/hr" />
          <Num label="Markup" value={markup} set={setMarkup} suffix="%" />
        </div>
      </details>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-[15px]">
        <dt className="text-ink-2">Surface</dt><dd className="text-right">{Math.round(area).toLocaleString()} sq ft</dd>
        <dt className="text-ink-2">Paint</dt><dd className="text-right">{gallons} gal · {money(gallons * gal)}</dd>
        <dt className="text-ink-2">Materials + sundries</dt><dd className="text-right">{money(materials)}</dd>
        <dt className="text-ink-2">Labor</dt><dd className="text-right">{hours.toFixed(1)} hrs · {money(hours * labor)}</dd>
      </dl>
      <div className="mt-3 flex items-baseline justify-between border-t border-hairline pt-3">
        <span className="text-[15px] text-ink-2">Quote</span>
        <span className="headline text-[36px]">{money(price)}</span>
      </div>
      <p className="text-right text-[13px] text-ink-2">{area ? `$${(price / area).toFixed(2)}/sq ft · profit ${money(price - cost)}` : ""}</p>
    </section>
  );
}

type Day = { name: string; high: number; low: number | null; rain: number; wind: string; forecast: string; verdict: string };

function JobSite() {
  const [addr, setAddr] = useState("");
  const [res, setRes] = useState<{ address: string; lat: number; lon: number; days: Day[] } | null>(null);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  return (
    <section className={card}>
      <h2 className="headline text-[26px]">Job site check</h2>
      <p className="pt-1 text-[15px] text-ink-2">Verify the address and see which days are good for exterior painting.</p>
      <form className="mt-3 flex gap-2" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr(""); setRes(null);
        try { setRes(await postJSON("/api/tools/job-site", { address: addr })); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
      }}>
        <input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="123 Main St, Rialto, CA 92376" autoComplete="street-address" className={field} aria-label="Job address" />
        <button disabled={busy || addr.length < 5} className="min-h-12 shrink-0 rounded-[12px] bg-navy px-4 font-semibold text-white disabled:opacity-50">{busy ? "…" : "Check"}</button>
      </form>
      {err && <p className="pt-2 text-[15px] text-red-700" role="alert">{err}</p>}
      {res && (
        <div className="pt-3">
          <p className="text-[15px]"><span className="font-semibold">{res.address}</span> · <a className="underline" href={`https://www.google.com/maps/search/?api=1&query=${res.lat},${res.lon}`} target="_blank" rel="noreferrer">Map</a></p>
          <ul className="mt-2 divide-y divide-hairline">
            {res.days.map((d) => (
              <li key={d.name} className="flex items-center justify-between gap-2 py-2 text-[15px]">
                <div><p className="font-semibold">{d.name}</p><p className="text-[13px] text-ink-2">{d.high}°/{d.low ?? "–"}° · rain {d.rain}% · wind {d.wind} · {d.forecast}</p></div>
                <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${d.verdict === "Good" ? "bg-green-100 text-green-800" : d.verdict === "OK" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}`}>{d.verdict}</span>
              </li>
            ))}
          </ul>
          <p className="pt-1 text-[12px] text-ink-2">Forecast: National Weather Service. Rule of thumb for latex; always check the paint label.</p>
        </div>
      )}
    </section>
  );
}

const LEADS = [
  { name: "Maria G.", where: "Torrance", job: "Interior · living room", ai: "$650 – $1,150", when: "Today 9:12 am" },
  { name: "Kevin R.", where: "Redondo Beach", job: "Exterior · 2-story house", ai: "$7,900 – $15,750", when: "Yesterday" },
  { name: "Oak Terrace HOA", where: "Rialto", job: "Exterior · apartment complex", ai: "$24,000 – $48,000", when: "Mon" },
];

type Lead = { name: string; where: string; job: string; ai: string; when: string; phone?: string };
type Booking = { phone: string; service: string; created_at: string; notes?: string; name: string };

export function Dashboard() {
  const [real, setReal] = useState<Lead[] | null>(null);
  useEffect(() => {
    postJSON<{ bookings: Booking[] }>("/api/admin/inbox", {})
      .then((d) => setReal(d.bookings.map((b) => ({
        name: b.name, where: b.phone, phone: b.phone, job: b.service,
        ai: b.notes?.match(/\$[\d,]+–\$[\d,]+/)?.[0] ?? "—", when: new Date(b.created_at).toLocaleString(),
      }))))
      .catch(() => {});
  }, []);
  const leads: Lead[] = real ?? LEADS;
  return (
    <div className="grid gap-6 pb-6">
      <div className="px-4 pt-1">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-brush">Owner dashboard · demo</p>
        <h1 className="headline text-[32px]">Hi Chavo</h1>
      </div>
      <div className="grid grid-cols-3 gap-2 px-4 text-center">
        {[[String(leads.length), "New leads"], ["2", "Jobs posted"], ["41", "AI previews"]].map(([n, l]) => (
          <div key={l} className="rounded-[14px] border border-hairline bg-field py-3"><p className="headline text-[28px]">{n}</p><p className="text-[13px] text-ink-2">{l}</p></div>
        ))}
      </div>
      <section className={card}>
        <div className="flex items-baseline justify-between"><h2 className="headline text-[26px]">New leads</h2><span className="text-[12px] text-ink-2">{real ? "live" : "sample data · log in at /admin for real leads"}</span></div>
        <ul className="mt-2 divide-y divide-hairline">
          {leads.map((l, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-3">
              <div><p className="font-semibold">{l.name} · <span className="font-normal text-ink-2">{l.where}</span></p><p className="text-[14px] text-ink-2">{l.job} · AI quote {l.ai}</p><p className="text-[12px] text-ink-2">{l.when}</p></div>
              <a href={l.phone ? `tel:${l.phone}` : undefined} aria-label={`Call ${l.name}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-white">📞</a>
            </li>
          ))}
        </ul>
      </section>
      <Calculator />
      <JobSite />
      <section className="px-4">
        <Link href="/admin" className="flex min-h-14 items-center justify-center rounded-[14px] border border-[#d2d2d7] bg-field text-[17px] font-semibold">📷 Post a before &amp; after</Link>
      </section>
    </div>
  );
}
