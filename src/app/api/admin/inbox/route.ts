import { fail, ok } from "@/lib/api";
import { ownerRpc } from "@/lib/owner";
export async function POST() {
  try { return ok(await ownerRpc("anchor_admin_inbox")); } catch (e) { return fail(e); }
}
