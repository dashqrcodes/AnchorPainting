import Link from "next/link";
import type { Project } from "@/lib/db";
import { photoUrl } from "@/lib/photos";
import { BeforeAfter } from "./BeforeAfter";
import { BeforeAfterCycle } from "./BeforeAfterCycle";
import { LikeButton, ShareButton } from "./Engage";

export function ProjectCard({ p, priority = false }: { p: Project; priority?: boolean }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm">
      {p.before_path ? (
        <BeforeAfterCycle before={photoUrl(p.before_path)!} after={photoUrl(p.after_path)!} alt={p.title} priority={priority} />
      ) : (
        <BeforeAfter before={null} after={photoUrl(p.after_path)!} alt={p.title} priority={priority} />
      )}
      <div className="p-3">
        <Link href={`/work/${p.slug}`} className="block">
          <h3 className="font-semibold hover:underline">{p.title}</h3>
          <p className="text-sm text-black/60 capitalize">{[p.service, p.city].filter(Boolean).join(" · ")}</p>
        </Link>
        <div className="mt-1 -ml-3 flex items-center">
          <LikeButton projectId={p.id} initial={p.likes} />
          <Link href={`/work/${p.slug}#comments-h`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-black/5">
            <span aria-hidden>💬</span>{p.comments}<span className="sr-only">comments</span>
          </Link>
          <ShareButton path={`/work/${p.slug}`} title={p.title} />
        </div>
      </div>
    </article>
  );
}
