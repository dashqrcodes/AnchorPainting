import { z } from "zod";
import { body, fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";
const S = z.object({ id: z.string().uuid(), status: z.enum(["new", "confirmed", "done", "cancelled"]) });
export async function POST(req: Request) {
  try { const b = await body(req, S); await ownerRpc("anchor_admin_booking_status", { p_id: b.id, p_status: b.status }); return ok({ ok: true }); } catch (e) { return fail(e); }
}
