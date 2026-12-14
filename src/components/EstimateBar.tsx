"use client";
import { useEffect, useState } from "react";

/** The page's single primary CTA, pinned to the thumb zone; hides once the estimate form is on screen. */
export function EstimateBar() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const el = document.getElementById("estimate");
    if (!el) return setHidden(true);
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-hairline bg-canvas px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] transition-transform duration-300 ease-out ${hidden ? "translate-y-full" : ""}`}
      aria-hidden={hidden}
    >
      <a href="#estimate" tabIndex={hidden ? -1 : 0} className="flex min-h-14 items-center justify-center rounded-[14px] bg-navy text-[19px] font-bold text-white active:bg-navy-pressed">
        Book my free estimate
      </a>
    </div>
  );
}
