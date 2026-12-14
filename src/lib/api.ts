import "server-only";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { RpcError } from "./db";

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data ?? {}, { status });
}

export function fail(e: unknown) {
  if (e instanceof z.ZodError) return NextResponse.json({ error: e.issues[0]?.message || "Invalid input" }, { status: 400 });
  if (e instanceof RpcError) return NextResponse.json({ error: e.status >= 500 ? "Service unavailable, please try again." : e.message }, { status: e.status });
  console.error("[anchor] api error", e);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function body<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  const json = await req.json().catch(() => ({}));
  return schema.parse(json);
}

// ---- owner session: httpOnly cookie = HMAC(admin key, "owner") ----
const COOKIE = "anchor_owner";
const adminKey = () => process.env.ANCHOR_ADMIN_KEY || "";
const sessionValue = () => createHmac("sha256", adminKey()).update("owner-session-v1").digest("hex");

export async function isOwner(): Promise<boolean> {
  if (!adminKey()) return false;
  const v = (await cookies()).get(COOKIE)?.value || "";
  const a = Buffer.from(v), b = Buffer.from(sessionValue());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startOwnerSession() {
  (await cookies()).set(COOKIE, sessionValue(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endOwnerSession() {
  (await cookies()).delete(COOKIE);
}

export function passwordMatches(input: string): boolean {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real) return false;
  const a = createHmac("sha256", "cmp").update(input).digest();
  const b = createHmac("sha256", "cmp").update(real).digest();
  return timingSafeEqual(a, b);
}

export const ADMIN_KEY = adminKey;
