import { z } from "zod";
import { rpc } from "@/lib/db";
import { body, fail, ok } from "@/lib/api";
import { notifyOwner } from "@/lib/notify";

const S = z.object({
  name: z.string().trim().min(1, "Add your name").max(80),
  phone: z.string().trim().min(7, "Add a valid phone number").max(30).regex(/^[0-9+().\-\s]+$/, "Add a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Check the email address").max(120)]).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  service: z.enum(["interior", "exterior", "commercial", "cabinets", "other"]).default("interior"),
  preferred_date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional().default(""),
  preferred_time: z.string().max(40).optional().default(""),
  notes: z.string().max(2000).optional().default(""),
  website: z.string().max(0).optional(), // honeypot must be empty
});

export async function POST(req: Request) {
  try {
    const b = await body(req, S);
    const { website: _hp, ...p } = b;
    const r = await rpc("anchor_create_booking", { p });
    await notifyOwner("New lead: " + p.service, (p.notes || "Wants a free estimate.").slice(0, 200) + " Tap to call them.");
    return ok(r);
  } catch (e) { return fail(e); }
}
