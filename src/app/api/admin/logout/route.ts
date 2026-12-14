import { endOwnerSession, ok } from "@/lib/api";
export async function POST() { await endOwnerSession(); return ok({ ok: true }); }
