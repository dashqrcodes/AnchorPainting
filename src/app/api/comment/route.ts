import { z } from "zod";
import { revalidateTag } from "next/cache";
import { rpc } from "@/lib/db";
import { body, fail, ok } from "@/lib/api";

const S = z.object({
  projectId: z.string().uuid(),
  visitorId: z.string().min(8).max(64),
  name: z.string().trim().min(1, "Add your name").max(60),
  body: z.string().trim().min(1, "Write a comment").max(1000),
});

export async function POST(req: Request) {
  try {
    const b = await body(req, S);
    const r = await rpc("anchor_add_comment", { p_project: b.projectId, p_visitor: b.visitorId, p_name: b.name, p_body: b.body });
    revalidateTag("projects", "max");
    return ok(r);
  } catch (e) { return fail(e); }
}
