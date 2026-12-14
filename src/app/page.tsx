import { Suspense } from "react";
import Link from "next/link";
import { SITE, SERVICES, telHref, smsHref, type ServiceKey } from "@/lib/site";
import { listProjects } from "@/lib/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { BookingForm } from "@/components/BookingForm";

async function Gallery() {
  const projects = await listProjects();
  if (!projects.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-navy/20 bg-white p-10 text-center">
        <p className="text-lg font-semibold">New before &amp; after photos are on the way.</p>
        <p className="mt-1 text-black/60">Want to see past work now? Call or text and we&apos;ll send examples.</p>
        <a href={smsHref} className="mt-4 inline-block rounded-full bg-navy px-5 py-3 font-semibold text-white">Text for photos</a>
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => <ProjectCard key={p.id} p={p} priority={i === 0} />)}
    </div>
  );
}

function GallerySkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="aspect-[4/3] animate-pulse bg-navy/10" />
          <div className="space-y-2 p-3"><div className="h-4 w-2/3 rounded bg-navy/10" /><div className="h-3 w-1/3 rounded bg-navy/10" /></div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(circle at 80% 20%, #e8913a 0, transparent 45%)" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
          <p
 className="text-sm font-semibold uppercase tracking-widest text-paint">House painters · {SITE.area}</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">{SITE.tagline}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">
            Professional interior, exterior, and commercial painting that transforms spaces and stands the test of time.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={telHref} className="flex min-h-14 items-center justify-center rounded-xl bg-paint px-6 text-lg font-bold text-navy hover:bg-paint-dark">
              📞 Call {SITE.phoneDisplay}
            </a>
            <Link href="#estimate" className="flex min-h-14 items-center justify-center rounded-xl border-2 border-white/40 px-6 text-lg font-semibold hover:bg-white/10">
              Get a free estimate
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
            {SITE.badges.map((b) => <li key={b}>✓ {b}</li>)}
          </ul>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/team/owner.webp" width={1400} height={1050} fetchPriority="high"
            alt="Chavo, owner of Anchor Painting"
            className="mx-auto aspect-[4/5] w-full max-w-sm rounded-3xl object-cover object-[50%_35%] shadow-2xl ring-4 ring-white/10 md:max-w-none"
          />
        </div>
      </section>


      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Before &amp; after</h2>
            <p className="mt-1 text-black/60">Drag the slider on any photo. Like, comment, and share your favorites.</p>
          </div>
        </div>
        <div className="mt-6">
          <Suspense fallback={<GallerySkeleton />}><Gallery /></Suspense>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl font-bold">The prep is the difference</h2>
            <p className="mt-3 text-lg text-black/70">
              A great finish starts before the first coat: patching, sanding, and smoothing every surface by hand.
              We don&apos;t just paint walls — we take pride in every brushstroke.
            </p>
            <div className="mt-6 flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/team/owner.webp" width={1400} height={1050} loading="lazy" alt="Chavo, owner of Anchor Painting" className="h-20 w-20 rounded-full object-cover object-[50%_30%]" />
              <div>
                <p className="font-semibold">Meet Chavo</p>
                <p className="text-sm text-black/60">Owner · on every job</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["/team/surface-prep.webp", 1400, 1050, "Hand-sanding drywall patches smooth"],
              ["/team/detail-prep.webp", 1400, 1050, "Careful prep around outlets and trim"],
              ["/team/stair-rail-refinish.webp", 1050, 1400, "Refinishing a wood stair rail"],
              ["/team/sanding-wall.webp", 1050, 1400, "Feathering patched drywall before priming"],
            ].map(([src, w, h, alt]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src as string} src={src as string} width={w as number} height={h as number} alt={alt as string} loading="lazy" decoding="async" className="aspect-square w-full rounded-2xl object-cover" />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-bold">What we paint</h2>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {(Object.keys(SERVICES) as ServiceKey[]).map((k) => (
              <Link key={k} href={`/services/${k}`} className="group rounded-2xl border border-black/10 bg-white p-6 transition hover:border-paint hover:shadow-md">
                <h3 className="text-xl font-bold group-hover:text-paint-dark">{SERVICES[k].title}</h3>
                <p className="mt-2 text-black/70">{SERVICES[k].blurb}</p>
                <span className="mt-4 inline-block font-semibold text-navy">Learn more →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-4">
          {[
            ["Call or message", "Tell us about your project — we respond within 1 business day."],
            ["Free estimate", "We visit, look at the job, and give you a clear price."],
            ["We paint", "Prep, protect, paint, and clean up — on schedule."],
            ["You love it", "Final walkthrough together. Satisfaction guaranteed."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-2xl bg-white p-5 shadow-sm">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-paint font-bold text-navy">{i + 1}</span>
              <p className="mt-3 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-black/65">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="estimate" className="scroll-mt-20 bg-navy">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2 md:items-center">
          <div className="text-white">
            <h2 className="text-3xl font-bold">Book your free estimate</h2>
            <p className="mt-3 text-white/85">Pick a day that works. We&apos;ll call to confirm — no obligation.</p>
            <a href={telHref} className="mt-6 inline-block text-2xl font-bold text-paint">{SITE.phoneDisplay}</a>
            <p className="text-sm text-white/70">Prefer to talk? Call or text anytime.</p>
          </div>
          <BookingForm />
        </div>
      </section>
    </>
  );
}
