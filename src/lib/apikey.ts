import "server-only";
import { createHash } from "node:crypto";
import { planFor } from "./core";
import { supabaseAdmin } from "./supabase";

export const hashKey = (k: string) => createHash("sha256").update(k).digest("hex");

/** Resolves a Bearer API key to its workspace, or returns an error. */
export async function authKey(req: Request) {
  const key = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!key.startsWith("ac_")) return { error: "Missing API key", status: 401 as const };
  const db = supabaseAdmin();
  const { data } = await db.from("api_keys").select("org_id").eq("key_hash", hashKey(key)).eq("revoked", false).maybeSingle();
  if (!data) return { error: "Invalid API key", status: 401 as const };
  const plan = await planFor(data.org_id);
  if (!plan.api) return { error: "API access needs the Pro plan", status: 403 as const };
  return { db, orgId: data.org_id as string, plan };
}
