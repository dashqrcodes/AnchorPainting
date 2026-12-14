export const instant = false;

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProject } from "@/lib/projects";
import { photoUrl } from "@/lib/photos";
import { SITE, telHref } from "@/lib/site";
import { BeforeAfter } from "@/components/BeforeAfter";
import { Comments, LikeButton, ShareButton } from "@/components/Engage";

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: "Project not found" };
  const title = `${p.title}${p.city ? ` in ${p.city}` : ""} — Before & After`;
  const description = p.description || `${p.service} painting by ${SITE.name}. See the before and after.`;
  const img = photoUrl(p.after_path)!;
  return {
    title, description, alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title, description, url: `/work/${p.slug}`, images: [{ url: img }] },
    twitter: { card: "summary_large_image", title, description, images: [img] },
  };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const jsonLd = {
    "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.description,
    image: [photoUrl(p.after_path), photoUrl(p.before_path)].filter(Boolean), dateCreated: p.created_at,
    creator: { "@id": `${SITE.url}/#business` },
  };
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/#work" className="text-sm font-medium text-navy">← All projects</Link>
      <h1 className="mt-2 text-3xl font-bold">{p.title}</h1>
      <p className="capitalize text-black/60">{[p.service, p.city].filter(Boolean).join(" · ")}</p>
      <div className="mt-4"><BeforeAfter before={photoUrl(p.before_path)} after={photoUrl(p.after_path)!} alt={p.title} priority /></div>
      <div className="mt-2 -ml-3 flex items-center">
        <LikeButton projectId={p.id} initial={p.likes} />
        <ShareButton path={`/work/${p.slug}`} title={p.title} />
      </div>
      {p.description && <p className="mt-4 whitespace-pre-wrap text-lg">{p.description}</p>}
      <div className="mt-6 rounded-2xl bg-navy p-5 text-white">
        <p className="text-lg font-semibold">Want results like this?</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <a href={telHref} className="flex min-h-12 items-center justify-center rounded-xl bg-brush px-5 font-bold text-white">Call {SITE.phoneDisplay}</a>
          <Link href="/#estimate" className="flex min-h-12 items-center justify-center rounded-xl border border-white/40 px-5 font-semibold">Free estimate</Link>
        </div>
      </div>
      <Comments projectId={p.id} initial={p.comment_list} />
    </article>
  );
}
