"use client";
import { usePathname } from "next/navigation";
import { telHref } from "@/lib/site";

/** The page's single primary CTA, always pinned to the thumb zone. */
export function EstimateBar() {
  const path = usePathname();
  if (path.startsWith("/dashboard") || path.startsWith("/admin")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-hairline bg-canvas px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
      <a href={telHref} className="flex min-h-14 items-center justify-center rounded-[14px] bg-navy text-[19px] font-bold text-white active:bg-navy-pressed">
        Book my free estimate
      </a>
    </div>
  );
}
