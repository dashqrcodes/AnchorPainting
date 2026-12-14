import "server-only";
import { RpcError, rpc } from "./db";
import { ADMIN_KEY, isOwner } from "./api";

/** Calls an owner-only RPC after verifying the owner session cookie. */
export async function ownerRpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!(await isOwner())) throw new RpcError("Please log in again.", 401);
  return rpc<T>(fn, { p_key: ADMIN_KEY(), ...args });
}
