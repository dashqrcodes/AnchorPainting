import { connection } from "next/server";
import { rpc } from "@/lib/db";

// Weekly cron hits this so the Supabase Free project never pauses for inactivity.
export async function GET(req: Request) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("unauthorized", { status: 401 });
  try {
    const list = await rpc<unknown[]>("anchor_list_projects");
    return Response.json({ ok: true, projects: list.length });
  } catch (e) {
    console.error("[anchor] keepalive failed", e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
