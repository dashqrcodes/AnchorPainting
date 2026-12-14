import { z } from "zod";
import { rpc } from "@/lib/db";
import { body, fail, ok } from "@/lib/api";

const S = z.object({ threadId: z.string().uuid(), token: z.string().min(16).max(128), after: z.number().int().min(0).default(0) });

export async function POST(req: Request) {
  try {
    const b = await body(req, S);
    return ok(await rpc("anchor_thread_get", { p_thread: b.threadId, p_token: b.token, p_after: b.after }));
  } catch (e) { return fail(e); }
}
