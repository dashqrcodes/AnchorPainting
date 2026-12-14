import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES, SITE, telHref, type ServiceKey } from "@/lib/site";
import { listProjects } from "@/lib/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { BookingForm } from "@/components/BookingForm";

export function generateStaticParams() {
  return Object.keys(SERVICES).map((service) => ({ service }));
}

export async function generateMetadata({ params }: PageProps<"/services/[service]">): Promise<Metadata> {
  const { service } = await params;
  const s = SERVICES[service as ServiceKey];
  if (!s) return {};
  return {
    title: `${s.title} in Los Angeles — Free Estimates`,
    description: `${s.blurb} ${SITE.name} serves the ${SITE.area}. Call ${SITE.phoneDisplay}.`,
    alternates: { canonical: `/services/${service}` },
  };
}

export default async function ServicePage({ params }: PageProps<"/services/[service]">) {
  const { service } = await params;
  const s = SERVICES[service as ServiceKey];
  if (!s) notFound();
  const projects = (await listProjects()).filter((p) => p.service === service).slice(0, 6);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Service", serviceType: s.title, name: `${s.title} — ${SITE.name}`,
    provider: { "@id": `${SITE.url}/#business` }, areaServed: SITE.area, description: s.blurb,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h1 className="text-4xl font-extrabold">{s.title} in Los Angeles</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/85">{s.blurb}</p>
          <a href={telHref} className="mt-6 inline-flex min-h-14 items-center rounded-xl bg-brush px-6 text-lg font-bold text-white">📞 Call {SITE.phoneDisplay}</a>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold">What&apos;s included</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {s.items.map((i) => <li key={i} className="rounded-xl bg-white p-4 shadow-sm">✓ {i}</li>)}
        </ul>
        {projects.length > 0 && (
          <>
            <h2 className="mt-12 text-2xl font-bold">Recent {s.title.toLowerCase()} projects</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
          </>
        )}
      </section>
      <section id="estimate" className="bg-navy">
        <div className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="mb-4 text-2xl font-bold text-white">Free {s.title.toLowerCase()} estimate</h2>
          <BookingForm defaultService={service} />
        </div>
      </section>
    </>
  );
}
