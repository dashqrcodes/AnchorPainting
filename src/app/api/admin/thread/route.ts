import { z } from "zod";
import { body, fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";
const S = z.object({ id: z.string().uuid() });
export async function POST(req: Request) {
  try { const { id } = await body(req, S); return ok(await ownerRpc("anchor_admin_thread", { p_thread: id })); } catch (e) { return fail(e); }
}
