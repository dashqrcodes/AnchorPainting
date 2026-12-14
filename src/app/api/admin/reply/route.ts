import { z } from "zod";
import { body, fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";
const S = z.object({ id: z.string().uuid(), body: z.string().trim().min(1).max(2000) });
export async function POST(req: Request) {
  try { const b = await body(req, S); await ownerRpc("anchor_admin_reply", { p_thread: b.id, p_body: b.body }); return ok({ ok: true }); } catch (e) { return fail(e); }
}
