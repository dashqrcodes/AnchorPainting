import { fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";
export async function POST() {
  try { return ok({ prefix: await ownerRpc<string>("anchor_admin_upload_ticket") }); } catch (e) { return fail(e); }
}
