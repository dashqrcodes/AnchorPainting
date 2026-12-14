import { SITE } from "@/lib/site";
import { BookingForm } from "@/components/BookingForm";
import { HeroRotator } from "@/components/HeroRotator";
import { BeforeAfterCycle } from "@/components/BeforeAfterCycle";

const SLIDES = [
  { src: "/team/sanding-wall.webp", alt: "Sanding patched drywall smooth before paint", caption: "Every patch sanded smooth before a drop of paint." },
  { src: "/team/stair-rail-refinish.webp", alt: "Refinishing a wood stair rail", caption: "Woodwork, rails, and trim — refinished by hand." },
  { src: "/team/detail-prep.webp", alt: "Careful prep around an outlet", caption: "The details most painters skip." },
  { src: "/team/surface-prep.webp", alt: "Feathering drywall compound", caption: "Prep is the difference you can see." },
];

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
      <section className="pt-1 pb-6">
        <h2 className="headline px-4 pb-1 text-[26px]">Before &amp; after</h2>
        <p className="px-4 pb-4 text-[15px] text-ink-2">Interior and exterior — see the difference.</p>
        <div className="grid gap-6">
          {[
            ["exterior", "Exterior · two-story apartment complex"],
            ["beach", "Exterior · two-story beach house"],
            ["interior", "Interior · drywall repair and repaint"],
          ].map(([k, t]) => (
            <figure key={k}>
              <BeforeAfterCycle before={`/concept/${k}-before.webp`} after={`/concept/${k}-after.webp`} alt={t} aspect="4 / 5" interval={2500} note="AI concept" priority={k === "exterior"} />
              <figcaption className="px-4 pt-2 font-serif text-[19px] text-ink-2">{t}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <HeroRotator slides={SLIDES} />

      <h1 className="headline px-4 pt-1 pb-2 text-[32px]">Color your world right.</h1>
      <p className="px-4 text-[19px] leading-[1.4] text-ink-2">
        Interior, exterior, and commercial painting across Greater Los Angeles. Licensed &amp; insured. Free estimates.
      </p>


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
        </ul>
        <p className="mt-6 font-serif text-[22px] leading-snug">&ldquo;We don&apos;t just paint walls — we take pride in every brushstroke.&rdquo;</p>
      </section>

      <section id="estimate" className="scroll-mt-4 px-4 pt-10">
        <h2 className="headline text-[26px]">Book a free estimate</h2>
        <div className="pb-2" />
        <BookingForm />

      </section>
    </>
  );
}
