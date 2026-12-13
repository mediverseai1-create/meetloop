import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { configured, supabaseServer } from "./supabase";
import { PLANS, TRIAL_DAYS, type PlanId } from "./plans";

export const getSession = cache(async () => {
  if (!configured()) redirect("/login");
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data: orgId, error } = await db.rpc("ensure_workspace");
  if (error) throw new Error("Could not open your workspace. Check that supabase/schema.sql has been run.");
  const [org, member, sub] = await Promise.all([
    db.from("organizations").select("*").eq("id", orgId).single(),
    db.from("memberships").select("*").eq("user_id", user.id).single(),
    db.from("subscriptions").select("*").eq("org_id", orgId).maybeSingle(),
  ]);
  const active = sub.data && sub.data.status === "active";
  const base = PLANS[(active ? sub.data!.plan : "free") as PlanId];
  const trial = base.id === "free" && Date.now() - Date.parse(org.data!.created_at) < TRIAL_DAYS * 86400000;
  const plan = trial ? { ...base, insights: true } : base;
  return {
    db, user, orgId: orgId as string, org: org.data!, member: member.data!, subscription: sub.data, plan, trial,
    isAdmin: ["owner", "admin"].includes(member.data!.role),
  };
});
export type Session = Awaited<ReturnType<typeof getSession>>;
