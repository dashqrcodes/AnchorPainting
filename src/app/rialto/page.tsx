import type { Metadata } from "next";
import { HeroRotator } from "@/components/HeroRotator";

export const metadata: Metadata = {
  title: "Rialto Apartment Complex — Exterior Repaint",
  description: "Two-story apartment complex exterior repaint in Rialto, CA: stucco, trim, decks and railings.",
  alternates: { canonical: "/rialto" },
};

const SLIDES = [
  ["apt1", "Front elevation and second-floor deck"],
  ["apt2", "Deck railing and posts"],
  ["apt3", "Side elevation, stucco and windows"],
].flatMap(([k, t]) => [
  { src: `/concept/${k}-before.webp`, alt: `Before: ${t}`, caption: `${t} · before`, badge: "BEFORE" },
  { src: `/concept/${k}-after.webp`, alt: `After, beach colors: ${t}`, caption: `${t} · after: coastal white & navy (AI concept)`, badge: "AFTER" },
  { src: `/concept/${k}-green.webp`, alt: `After, sage and brown: ${t}`, caption: `${t} · after: sage green & brown (AI concept)`, badge: "AFTER" },
]);

export default function Rialto() {
  return (
    <>
      <h1 className="headline px-4 pt-1 pb-1 text-[32px]">Rialto apartment complex</h1>
      <p className="px-4 pb-4 text-[17px] text-ink-2">Two-story exterior repaint · stucco, trim, decks and railings</p>
      <HeroRotator slides={SLIDES} interval={2500} firstHold={2500} />
      <section className="px-4 pt-8">
        <h2 className="headline text-[26px]">The scope</h2>
        <ul className="mt-3 grid gap-2 text-[17px]">
          {["Option 1: coastal white stucco, white trim, navy decks and doors", "Option 2: soft sage green stucco, warm brown trim, decks and doors", "Prep: wash, patch, prime raw wood"].map((x) => (
            <li key={x} className="flex gap-3"><span className="text-brush">✓</span>{x}</li>
          ))}
        </ul>
      </section>
      <figure className="pt-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/concept/rialto-complex.webp" alt="The Rialto apartment complex" width={1008} height={541} loading="lazy" className="w-full" />
        <figcaption className="px-4 pt-2 font-serif text-[19px] text-ink-2">The complex</figcaption>
      </figure>
    </>
  );
}
