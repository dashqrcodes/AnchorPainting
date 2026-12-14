"use client";
import { useState } from "react";

/** Drag-to-compare before/after. Keyboard accessible (native range input). */
export function BeforeAfter({
  before, after, alt, priority = false, aspect = "4 / 3",
}: { before: string | null; after: string; alt: string; priority?: boolean; aspect?: string }) {
  const [pos, setPos] = useState(50);
  if (!before) {
    return (
      <div className="relative overflow-hidden rounded-xl bg-navy/10" style={{ aspectRatio: aspect }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after} alt={alt} className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
      </div>
    );
  }
  return (
    <div className="relative select-none overflow-hidden rounded-xl bg-navy/10" style={{ aspectRatio: aspect }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={`After: ${alt}`} className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" draggable={false} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={`Before: ${alt}`} className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} decoding="async" draggable={false} />
      </div>
      <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">BEFORE</span>
      <span className="pointer-events-none absolute right-2 top-2 rounded bg-paint px-2 py-0.5 text-xs font-semibold text-navy">AFTER</span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-lg">⇆</div>
      </div>
      <input
        type="range" min={0} max={100} value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Drag to compare before and after"
        className="ba-range absolute inset-0 h-full w-full cursor-ew-resize"
      />
    </div>
  );
}
