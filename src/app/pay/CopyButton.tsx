"use client";
import { useState } from "react";
export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2000); } catch {} }}
      className="mt-3 flex min-h-12 w-full items-center justify-center rounded-[12px] bg-navy text-[17px] font-semibold text-white"
    >
      {done ? "Copied ✓" : "Copy number"}
    </button>
  );
}
