import { saveQuota } from "@/app/actions/revenue";
import { ProGate } from "@/components/app/gate";
import { ActionForm, Submit } from "@/components/app/ui";
import { money, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Performance() {
  const s = await getSession();
  const month = new Date().toISOString().slice(0, 7);
  const [members, quotas, deals, calls, scores] = await Promise.all([
    s.db.from("memberships").select("user_id,full_name,email"),
    s.db.from("quotas").select("user_id,amount"),
    s.db.from("deals").select("owner_id,amount,stage,close_date"),
    s.db.from("calls").select("id,created_by").gte("created_at", `${month}-01`),
    s.db.from("call_scores").select("total,calls(created_by)"),
  ]);
  const sum = (l: { amount: number }[]) => l.reduce((t, d) => t + Math.round(Number(d.amount) * 100), 0) / 100;
  return (
    <>
      <Title title="Performance" sub={`Attainment is value won with a close date in ${month}, against each monthly quota. Set deal owners on the deal page.`} />
      {!s.plan.insights ? <ProGate what="Performance management" /> : (
        <Panel><div className="overflow-x-auto"><table className="table-a min-w-[720px]"><thead><tr><th>Person</th><th>Monthly quota</th><th>Won</th><th>Attainment</th><th>Open pipeline</th><th>Calls</th><th>Avg score</th></tr></thead><tbody>
          {(members.data ?? []).map((m) => {
            const quota = Number(quotas.data?.find((q) => q.user_id === m.user_id)?.amount ?? 0);
            const mine = (deals.data ?? []).filter((d) => d.owner_id === m.user_id);
            const won = sum(mine.filter((d) => d.stage === "won" && d.close_date?.startsWith(month)));
            const sc = (scores.data ?? []).filter((x) => (x.calls as unknown as { created_by: string } | null)?.created_by === m.user_id);
            return <tr key={m.user_id}><td className="font-semibold">{m.full_name || m.email}</td>
              <td>{s.isAdmin ? <ActionForm action={saveQuota} className="flex gap-2"><input type="hidden" name="user_id" value={m.user_id} /><input className="field !w-28" name="amount" type="number" min="0" step="1" defaultValue={quota || ""} aria-label={`Quota for ${m.email}`} required /><Submit className="btn-outline !h-10 !px-3">Set</Submit></ActionForm> : money(quota, s.org.currency)}</td>
              <td>{money(won, s.org.currency)}</td><td>{quota ? `${Math.round((won / quota) * 100)}%` : "—"}</td>
              <td>{money(sum(mine.filter((d) => d.stage !== "won" && d.stage !== "lost")), s.org.currency)}</td>
              <td>{(calls.data ?? []).filter((c) => c.created_by === m.user_id).length}</td>
              <td>{sc.length ? `${Math.round(sc.reduce((t, x) => t + x.total, 0) / sc.length)}%` : "—"}</td></tr>;
          })}
        </tbody></table></div></Panel>
      )}
    </>
  );
}
