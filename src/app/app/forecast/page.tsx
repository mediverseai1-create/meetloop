import Link from "next/link";
import { ProGate } from "@/components/app/gate";
import { money, Panel, Title } from "@/components/app/server";
import { dealsWithRisk } from "@/lib/core";
import { forecast } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function Forecast() {
  const s = await getSession();
  const deals = await dealsWithRisk(s.db, s.orgId);
  const months = forecast(deals);
  const top = Math.max(1, ...months.map((m) => m.best));
  const flagged = deals.filter((d) => d.risks.length && d.stage === "negotiation");
  const m$ = (n: number) => money(n, s.org.currency);
  return (
    <>
      <Title title="Forecast" sub="Commit is won plus negotiation with a next step. Best case is won plus all open. Weighted applies fixed stage weights.">
        <a className="btn-outline" href="/api/export/deals">Export CSV</a>
      </Title>
      {!s.plan.insights ? <ProGate what="Forecasting" /> : (
        <div className="space-y-6">
          <Panel title="By close month">
            {months.length ? <div className="overflow-x-auto"><table className="table-a min-w-[640px]"><thead><tr><th>Month</th><th>Deals</th><th>Won</th><th>Commit</th><th>Weighted</th><th>Best case</th><th className="w-1/4"></th></tr></thead><tbody>{months.map((m) => <tr key={m.month}><td className="font-semibold">{m.month}</td><td>{m.count}</td><td>{m$(m.won)}</td><td>{m$(m.commit)}</td><td>{m$(m.weighted)}</td><td>{m$(m.best)}</td><td><span className="relative block h-3 rounded-full bg-line"><span className="absolute inset-y-0 left-0 rounded-full bg-[#b0f0da]" style={{ width: `${(m.best / top) * 100}%` }} /><span className="absolute inset-y-0 left-0 rounded-full bg-leaf" style={{ width: `${(m.commit / top) * 100}%` }} /></span></td></tr>)}</tbody></table></div> : <p className="text-muted">Add deals with amounts and close dates to build a forecast.</p>}
          </Panel>
          <Panel title="Late-stage deals to check before you commit">
            {flagged.length ? <ul className="space-y-2">{flagged.map((d) => <li key={d.id}><Link className="font-semibold text-blue" href={`/app/deals/${d.id}`}>{d.name}</Link> · {m$(d.amount)}<span className="ml-2 text-[#b42318]">{d.risks.join(", ")}</span></li>)}</ul> : <p className="text-muted">No flagged deals in negotiation.</p>}
          </Panel>
        </div>
      )}
    </>
  );
}
