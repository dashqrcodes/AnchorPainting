import { Suspense } from "react";
import Link from "next/link";
import { SITE, SERVICES, smsHref, telHref, type ServiceKey } from "@/lib/site";
import { listProjects } from "@/lib/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { BookingForm } from "@/components/BookingForm";
import { HeroRotator } from "@/components/HeroRotator";

const SLIDES = [
  { src: "/team/owner.webp", alt: "Chavo, owner of Anchor Painting", caption: "Meet Chavo — owner, and on every job." },
  { src: "/team/sanding-wall.webp", alt: "Sanding patched drywall smooth before paint", caption: "Every patch sanded smooth before a drop of paint." },
  { src: "/team/stair-rail-refinish.webp", alt: "Refinishing a wood stair rail", caption: "Woodwork, rails, and trim — refinished by hand." },
  { src: "/team/detail-prep.webp", alt: "Careful prep around an outlet", caption: "The details most painters skip." },
  { src: "/team/surface-prep.webp", alt: "Feathering drywall compound", caption: "Prep is the difference you can see." },
];

const TICKER_A = ["Living rooms", "Kitchens", "Cabinets", "Accent walls", "Ceilings", "Trim & doors", "Bedrooms", "Stair rails"];
const TICKER_B = ["Stucco", "Siding", "Fences", "Decks", "Garage doors", "Storefronts", "Offices", "Apartments"];

async function Gallery() {
  const projects = await listProjects();
  if (!projects.length) {
    return (
      <div className="mx-4 border border-dashed border-hairline bg-field p-6 text-center">
        <p className="font-serif text-[22px] leading-tight">Before &amp; afters land here.</p>
        <p className="mt-2 text-[15px] text-ink-2">
          Chavo snaps a before and an after on his phone; it appears here with a slider customers can like, comment on, and share.
        </p>
        <a href={smsHref} className="mt-4 inline-flex min-h-11 items-center rounded-full border border-hairline bg-surface px-4 text-[15px] font-semibold">
          Text for recent photos
        </a>
      </div>
    );
  }
  return <div className="grid gap-6">{projects.map((p, i) => <ProjectCard key={p.id} p={p} priority={i === 0} />)}</div>;
}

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
      <HeroRotator slides={SLIDES} />

      <h1 className="headline px-4 pt-1 pb-2 text-[32px]">Color your world right.</h1>
      <p className="px-4 text-[19px] leading-[1.4] text-ink-2">
        Interior, exterior, and commercial painting across Greater Los Angeles. Licensed &amp; insured. Free estimates.
      </p>

      <div className="flex flex-wrap gap-2 px-4 pt-4">
        <Link href="#estimate" className="inline-flex min-h-11 items-center rounded-full bg-navy px-[18px] text-[16px] font-semibold text-white">Free estimate</Link>
        <Link href="#work" className="inline-flex min-h-11 items-center rounded-full border border-[#d6d3cc] bg-surface px-[18px] text-[16px] font-medium">Before &amp; afters</Link>
        {(Object.keys(SERVICES) as ServiceKey[]).map((k) => (
          <Link key={k} href={`/services/${k}`} className="inline-flex min-h-11 items-center rounded-full border border-[#d6d3cc] bg-surface px-[18px] text-[16px] font-medium">
            {SERVICES[k].title.replace(" Painting", "")}
          </Link>
        ))}
      </div>

      <div className="pt-6 pb-8" aria-hidden>
        <Ticker words={TICKER_A} className="drift-a" color="#a8998d" />
        <Ticker words={TICKER_B} className="drift-b" color="#c2b5aa" />
      </div>

      <section id="work" className="scroll-mt-4">
        <h2 className="headline px-4 pb-1 text-[26px]">Before &amp; after</h2>
        <p className="px-4 pb-4 text-[15px] text-ink-2">Real jobs. Tap any one to like, comment, or share.</p>
        <Suspense fallback={<div className="mx-4 aspect-[4/3] animate-pulse bg-surface" />}>
          <Gallery />
        </Suspense>
      </section>

      <section className="px-4 pt-10">
        <h2 className="headline text-[26px]">How it works</h2>
        <ol className="mt-3 divide-y divide-hairline border-y border-hairline">
          {[
            ["Call, text, or chat", "We reply within 1 business day."],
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
        </ul>
        <p className="mt-6 font-serif text-[22px] leading-snug">&ldquo;We don&apos;t just paint walls — we take pride in every brushstroke.&rdquo;</p>
      </section>

      <section id="estimate" className="scroll-mt-4 px-4 pt-10">
        <h2 className="headline text-[26px]">Book a free estimate</h2>
        <p className="pb-4 text-[15px] text-ink-2">Pick a day. We&apos;ll call to confirm — no obligation. Or call <a href={telHref} className="font-semibold text-ink underline">{SITE.phoneDisplay}</a>.</p>
        <BookingForm />
      </section>
    </>
  );
}
