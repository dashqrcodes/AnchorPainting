import { z } from "zod";
import { body, fail, ok, passwordMatches, startOwnerSession } from "@/lib/api";

const S = z.object({ password: z.string().min(1).max(200) });
const attempts = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const a = attempts.get(ip);
    const now = Date.now();
    if (a && now - a.t < 15 * 60_000 && a.n >= 8) return ok({ error: "Too many tries. Wait 15 minutes." }, 429);
    const b = await body(req, S);
    if (!passwordMatches(b.password)) {
      attempts.set(ip, { n: (a && now - a.t < 15 * 60_000 ? a.n : 0) + 1, t: a && now - a.t < 15 * 60_000 ? a.t : now });
      return ok({ error: "Wrong password." }, 401);
    }
    attempts.delete(ip);
    await startOwnerSession();
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
