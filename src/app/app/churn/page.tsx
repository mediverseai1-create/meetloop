import Link from "next/link";
import { ProGate } from "@/components/app/gate";
import { Panel, Title } from "@/components/app/server";
import { churnRisk } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function Churn() {
  const s = await getSession();
  const [accounts, deals, calls, tasks] = await Promise.all([
    s.db.from("accounts").select("id,name"),
    s.db.from("deals").select("id,account_id"),
    s.db.from("calls").select("deal_id,call_date,summary").eq("status", "ready"),
    s.db.from("tasks").select("deal_id,due_date").eq("done", false),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const recent = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  const rows = (accounts.data ?? []).map((a) => {
    const ids = new Set((deals.data ?? []).filter((d) => d.account_id === a.id).map((d) => d.id));
    const mine = (calls.data ?? []).filter((c) => ids.has(c.deal_id));
    return { ...a, ...churnRisk({
      lastCall: mine.map((c) => c.call_date as string).sort().at(-1) ?? null,
      overdue: (tasks.data ?? []).filter((t) => ids.has(t.deal_id) && t.due_date && t.due_date < today).length,
      objections: mine.filter((c) => c.call_date >= recent).reduce((n, c) => n + (c.summary?.objections?.length ?? 0), 0),
    }) };
  }).sort((a, b) => b.score - a.score);
  const tone = { High: "bg-[#fee4e2] text-[#b42318]", Medium: "bg-[#fef0c7] text-[#93370d]", Low: "bg-[#d1fadf] text-[#067647]" } as Record<string, string>;
  return (
    <>
      <Title title="Churn risk" sub="A rules-based score from silence, overdue tasks and concerns raised in the last 90 days. It is not a trained prediction model." />
      {!s.plan.insights ? <ProGate what="Churn signals" /> : (
        <Panel>{rows.length ? <div className="overflow-x-auto"><table className="table-a"><thead><tr><th>Account</th><th>Risk</th><th>Score</th><th>Why</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td className="font-semibold">{r.name}</td><td><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone[r.level]}`}>{r.level}</span></td><td>{r.score}</td><td className="text-muted">{r.reasons.join(" · ") || "No warning signs"}</td></tr>)}</tbody></table></div> : <p className="text-muted">Add <Link className="text-blue" href="/app/accounts">accounts</Link> and link deals to them.</p>}</Panel>
      )}
    </>
  );
}
