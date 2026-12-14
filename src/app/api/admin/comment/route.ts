import { z } from "zod";
import { revalidateTag } from "next/cache";
import { body, fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";
const S = z.object({ id: z.number().int().positive(), hidden: z.boolean() });
export async function POST(req: Request) {
  try { const b = await body(req, S); await ownerRpc("anchor_admin_hide_comment", { p_id: b.id, p_hidden: b.hidden }); revalidateTag("projects", "max"); return ok({ ok: true }); } catch (e) { return fail(e); }
}
