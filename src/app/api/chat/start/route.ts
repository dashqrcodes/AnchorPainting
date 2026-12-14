import { z } from "zod";
import { rpc } from "@/lib/db";
import { body, fail, ok } from "@/lib/api";

const S = z.object({
  name: z.string().trim().min(1, "Add your name").max(60),
  contact: z.string().trim().max(120).optional().default(""),
  body: z.string().trim().min(1).max(2000),
});

export async function POST(req: Request) {
  try {
    const b = await body(req, S);
    return ok(await rpc("anchor_start_thread", { p_name: b.name, p_contact: b.contact, p_body: b.body }));
  } catch (e) { return fail(e); }
}
