import { z } from "zod";
import { revalidateTag } from "next/cache";
import { rpc } from "@/lib/db";
import { body, fail, ok } from "@/lib/api";

const S = z.object({ projectId: z.string().uuid(), visitorId: z.string().min(8).max(64) });

export async function POST(req: Request) {
  try {
    const b = await body(req, S);
    const r = await rpc("anchor_toggle_like", { p_project: b.projectId, p_visitor: b.visitorId });
    revalidateTag("projects", "max");
    return ok(r);
  } catch (e) { return fail(e); }
}
