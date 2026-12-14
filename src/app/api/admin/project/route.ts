import { z } from "zod";
import { revalidateTag } from "next/cache";
import { body, fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";

const path = z.string().regex(/^p\/[0-9a-f-]{36}\/[a-z0-9._-]+$/, "Bad photo path");
const Save = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Add a title").max(120),
  description: z.string().max(2000).default(""),
  service: z.enum(["interior", "exterior", "commercial", "cabinets", "other"]),
  city: z.string().trim().max(80).default(""),
  before_path: path.optional().or(z.literal("")),
  after_path: path,
});
const Del = z.object({ id: z.string().uuid() });

export async function POST(req: Request) {
  try {
    const p = await body(req, Save);
    const r = await ownerRpc("anchor_admin_save_project", { p });
    revalidateTag("projects", "max");
    return ok(r);
  } catch (e) { return fail(e); }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await body(req, Del);
    await ownerRpc("anchor_admin_delete_project", { p_id: id });
    revalidateTag("projects", "max");
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
