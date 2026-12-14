import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { dbConfigured, rpc, type Project, type ProjectDetail } from "./db";

export async function listProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  if (!dbConfigured) return [];
  try {
    return await rpc<Project[]>("anchor_list_projects");
  } catch (e) {
    console.error("[anchor] listProjects failed", e);
    return [];
  }
}

export async function getProject(slug: string): Promise<ProjectDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects", `project-${slug}`);
  if (!dbConfigured) return null;
  try {
    return await rpc<ProjectDetail | null>("anchor_get_project", { p_slug: slug });
  } catch (e) {
    console.error("[anchor] getProject failed", e);
    return null;
  }
}
