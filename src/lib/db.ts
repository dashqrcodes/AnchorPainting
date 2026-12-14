import "server-only";

// Thin RPC client. The Anchor app holds only the PUBLIC key; every read/write goes
// through anchor_* SECURITY DEFINER functions that can touch nothing but anchor_* tables.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const dbConfigured = Boolean(URL_ && KEY);

export class RpcError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!URL_ || !KEY) throw new RpcError("Database not configured", 503);
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = "Request failed";
    try {
      const j = JSON.parse(text);
      msg = j.message || msg;
      if (j.code === "P0429") throw new RpcError("Too many requests — try again in a minute.", 429);
      if (j.code === "42501") throw new RpcError("Not authorized", 401);
    } catch (e) {
      if (e instanceof RpcError) throw e;
    }
    throw new RpcError(msg, res.status >= 500 ? 502 : 400);
  }
  return (text ? JSON.parse(text) : null) as T;
}

export type Project = {
  id: string;
  slug: string;
  title: string;
  description: string;
  service: string;
  city: string;
  before_path: string | null;
  after_path: string;
  created_at: string;
  likes: number;
  comments: number;
};

export type Comment = { id: number; name: string; body: string; created_at: string };
export type ProjectDetail = Project & { comment_list: Comment[] };
