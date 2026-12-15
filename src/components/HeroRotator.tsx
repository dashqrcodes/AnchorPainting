"use client";
import { useEffect, useRef, useState } from "react";

type Slide = { src: string; alt: string; caption: string; badge?: string };

/** Edge-to-edge 4:5 crossfade (dashmemories hub pattern): first slide holds 5s, then 3s each.
 *  Advances only after the next image has loaded; pauses when hidden; no rotation under reduced motion. */
export function HeroRotator({ slides, interval = 3000, firstHold = 5000, note, priority = true, beforeMs = 1500 }: { slides: Slide[]; interval?: number; firstHold?: number; note?: string; priority?: boolean; beforeMs?: number }) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      const next = (i + 1) % slides.length;
      const img = imgs.current[next];
      if (document.visibilityState !== "visible" || !(img?.complete && img.naturalWidth)) {
        img?.setAttribute("loading", "eager"); // make sure it is fetching
        return setTick((t) => t + 1); // retry shortly
      }
      setPrev(i);
      setI(next);
    }, slides[i]?.badge === "BEFORE" ? beforeMs : i === 0 && prev === null ? firstHold : interval);
    return () => clearTimeout(t);
  }, [i, prev, paused, slides, interval, firstHold, beforeMs, tick]);

  return (
    <div>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
        {slides.map((s, n) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.src}
            src={s.src}
            alt={s.alt}
            fetchPriority={n === 0 && priority ? "high" : "auto"}
            loading={n < 2 ? "eager" : "lazy"}
            decoding="async"
            ref={(el) => { imgs.current[n] = el; }}
            aria-hidden={n !== i}
            className={`absolute inset-0 h-full w-full object-cover ${
              n === i ? "z-[2] opacity-100 transition-opacity duration-700 ease-in-out" : n === prev ? "z-[1] opacity-100" : "z-0 opacity-0"
            }`}
          />
        ))}
        {slides[i]?.badge && (
          <span className={`absolute left-3 top-3 z-10 rounded px-2 py-0.5 text-xs font-bold tracking-wide text-white ${slides[i].badge === "AFTER" ? "bg-brush" : "bg-black/65"}`}>
            {slides[i].badge}
          </span>
        )}
        {note && <span className="absolute bottom-3 left-3 z-10 rounded bg-black/65 px-2 py-0.5 text-[11px] text-white">{note}</span>}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="absolute right-3 bottom-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/45 text-white"
          >
            {paused ? "▶" : "❚❚"}
          </button>
        )}
      </div>
      <div className="grid px-4 pt-3" aria-live="polite">
        {slides.map((s, n) => (
          <p
            key={s.src}
            className={`[grid-area:1/1] min-h-[2.7em] font-serif text-[19px] leading-[1.35] text-ink-2 ${
              n === i ? "opacity-100 transition-opacity delay-300 duration-[400ms] ease-out" : "opacity-0 transition-opacity duration-300 ease-in"
            }`}
          >
            {s.caption}
          </p>
        ))}
      </div>
    </div>
  );
}
