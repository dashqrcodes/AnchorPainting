"use client";
import { useEffect, useState } from "react";

/**
 * Auto-rotating before/after: cross-fades every `interval` ms (default 2.5s).
 * WCAG 2.2.2: auto-moving content needs a pause control -> tap/click or the button pauses.
 * Pauses while off-screen-irrelevant? (kept simple: pauses on hover and when tab is hidden).
 */
export function BeforeAfterCycle({
  before, after, alt, interval = 2500, priority = false, aspect = "4 / 3", note,
}: { before: string; after: string; alt: string; interval?: number; priority?: boolean; aspect?: string; note?: string }) {
  const [showAfter, setShowAfter] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (paused || hover) return;
    // Before holds 1.5s, after holds `interval` (2.5s).
    const t = setTimeout(() => {
      if (document.visibilityState === "visible") setShowAfter((v) => !v);
      else setShowAfter((v) => v);
    }, showAfter ? interval : 1500);
    return () => clearTimeout(t);
  }, [paused, hover, interval, showAfter]);

  const img = "absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out motion-reduce:duration-200";
  return (
    <div
      className="relative overflow-hidden bg-surface"
      style={{ aspectRatio: aspect }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={before} alt={`Before: ${alt}`} className={img} loading={priority ? "eager" : "lazy"} decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={`After: ${alt}`} className={`${img} ${showAfter ? "opacity-100" : "opacity-0"}`} loading={priority ? "eager" : "lazy"} decoding="async" aria-hidden={!showAfter} />

      <span
        className={`absolute left-2 top-2 rounded px-2 py-0.5 text-xs font-bold tracking-wide transition-colors ${showAfter ? "bg-brush text-white" : "bg-black/65 text-white"}`}
        aria-live="polite"
      >
        {showAfter ? "AFTER" : "BEFORE"}
      </span>
      {note && <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-0.5 text-[11px] text-white">{note}</span>}

      <div className="absolute right-2 top-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setShowAfter((v) => !v)}
          className="min-h-9 rounded-full bg-black/55 px-3 text-xs font-semibold text-white backdrop-blur"
          aria-label={showAfter ? "Show before photo" : "Show after photo"}
        >
          {showAfter ? "See before" : "See after"}
        </button>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="grid h-9 w-9 place-items-center rounded-full bg-black/55 text-sm text-white backdrop-blur"
          aria-label={paused ? "Play before and after rotation" : "Pause before and after rotation"}
        >
          {paused ? "▶" : "❚❚"}
        </button>
      </div>
    </div>
  );
}
