import type { Metadata } from "next";
import { signOut } from "@/app/actions/auth";
import { Shell } from "@/components/app/ui";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Workspace", robots: { index: false } };
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  const month = new Date().toISOString().slice(0, 7) + "-01";
  const [usage, unread] = await Promise.all([
    s.db.from("usage_events").select("credits").gte("created_at", month),
    s.db.from("notifications").select("id", { count: "exact", head: true }).eq("read", false),
  ]);
  const used = (usage.data ?? []).reduce((t, x) => t + x.credits, 0);
  return <Shell org={s.org.name} plan={s.plan.name} used={used} limit={s.plan.credits} unread={unread.count ?? 0} signOut={signOut}>{children}</Shell>;
}
