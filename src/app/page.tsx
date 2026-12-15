import Link from "next/link";
import { Suspense } from "react";
import { listProjects } from "@/lib/projects";
import { photoUrl } from "@/lib/photos";
import { SITE } from "@/lib/site";
import { AiPreview } from "@/components/AiPreview";
import { HeroRotator } from "@/components/HeroRotator";

const SLIDES = [
  { src: "/team/sanding-wall.webp", alt: "Sanding patched drywall smooth before paint", caption: "Every patch sanded smooth before a drop of paint." },
  { src: "/team/surface-prep.webp", alt: "Feathering drywall compound", caption: "Prep is the difference you can see." },
];

const BA = [
  ["exterior", "Two-story apartment complex"],
  ["beach", "Two-story beach house"],
  ["interior", "Interior drywall repair and repaint"],
  ["stairs", "Stair rail refinish"],
].flatMap(([k, t]) => [
  { src: `/concept/${k}-before.webp`, alt: `Before: ${t}`, caption: `${t} · before (AI concept)`, badge: "BEFORE" },
  { src: `/concept/${k}-after.webp`, alt: `After: ${t}`, caption: `${t} · after (AI concept)`, badge: "AFTER" },
]);

/** Chavo's real uploaded jobs lead the slideshow; AI concepts and team photos follow. */
async function Viewer() {
  const projects = await listProjects().catch(() => []);
  const real = projects.flatMap((p) => [
    ...(p.before_path ? [{ src: photoUrl(p.before_path)!, alt: `Before: ${p.title}`, caption: `${p.title} · before`, badge: "BEFORE" }] : []),
    { src: photoUrl(p.after_path)!, alt: `After: ${p.title}`, caption: `${p.title} · after`, badge: "AFTER" },
  ]);
  return <HeroRotator slides={[...real, ...BA, ...SLIDES]} interval={2500} firstHold={2500} />;
}

const TICKER_A = ["Living rooms", "Kitchens", "Cabinets", "Accent walls", "Ceilings", "Trim & doors", "Bedrooms", "Stair rails"];
const TICKER_B = ["Stucco", "Siding", "Fences", "Decks", "Garage doors", "Storefronts", "Offices", "Apartments"];


function Ticker({ words, className, color }: { words: string[]; className: string; color: string }) {
  const line = words.join("  ·  ") + "  ·  ";
  return (
    <div className="overflow-hidden whitespace-nowrap">
      <p className={`inline-block font-serif text-[22px] leading-[1.6] ${className}`} style={{ color }}>
        {line}{line}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="pb-6">
        <Suspense fallback={<HeroRotator slides={[...BA, ...SLIDES]} interval={2500} firstHold={2500} />}>
          <Viewer />
        </Suspense>
      </section>


      <AiPreview />

      <section className="px-4 pt-8">
        <h2 className="headline pb-3 text-[26px]">Recent project</h2>
        <Link href="/rialto" className="grid grid-cols-[112px_1fr] items-center gap-4 rounded-[14px] border border-hairline bg-field p-2 pr-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/concept/apt1-green.webp" alt="" width={112} height={140} loading="lazy" className="aspect-[4/5] w-28 rounded-[10px] object-cover" />
          <span>
            <span className="block font-serif text-[22px] leading-tight">Rialto apartment complex</span>
            <span className="block pt-1 text-[15px] text-ink-2">Exterior repaint · 2 color options</span>
            <span className="block pt-2 text-[15px] font-semibold text-navy">See before &amp; after →</span>
          </span>
        </Link>
      </section>


      <div className="pt-6 pb-8" aria-hidden>
        <Ticker words={TICKER_A} className="drift-a" color="#a8998d" />
        <Ticker words={TICKER_B} className="drift-b" color="#c2b5aa" />
      </div>




      <section className="px-4 pt-10">
        <h2 className="headline text-[26px]">How it works</h2>
        <ol className="mt-3 divide-y divide-hairline border-y border-hairline">
          {[
            ["Free estimate", "We see the job and give you a clear price."],
            ["We paint", "Prep, protect, paint, clean up — on schedule."],
            ["You love it", "Final walkthrough together. Satisfaction guaranteed."],
          ].map(([t, d], n) => (
            <li key={t} className="flex gap-4 py-4">
              <span className="font-serif text-[26px] leading-none text-brush">{n + 1}</span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-[15px] text-ink-2">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-4 pt-10">
        <h2 className="headline text-[26px]">Why Anchor</h2>
        <ul className="mt-3 grid gap-2 text-[17px]">
          {SITE.badges.map((b) => <li key={b} className="flex items-center gap-3"><span className="text-brush">✓</span>{b}</li>)}
          <li className="flex items-center gap-3"><span className="text-brush">✓</span>The owner on every job</li>
          <li className="flex items-center gap-3"><span className="text-brush">✓</span>Financing available</li>
        </ul>
        <p className="mt-6 font-serif text-[22px] leading-snug">&ldquo;We don&apos;t just paint walls — we take pride in every brushstroke.&rdquo;</p>
      </section>

    </>
  );
}
