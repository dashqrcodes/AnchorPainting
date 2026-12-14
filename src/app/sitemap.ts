import type { MetadataRoute } from "next";
import { SITE, SERVICES } from "@/lib/site";
import { listProjects } from "@/lib/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await listProjects();
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    ...Object.keys(SERVICES).map((s) => ({ url: `${SITE.url}/services/${s}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${SITE.url}/work/${p.slug}`, lastModified: p.created_at, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
