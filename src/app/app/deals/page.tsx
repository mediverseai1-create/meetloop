import Link from "next/link";
import { importCsv, saveDeal } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Empty, Field, money, Panel, Select, Title } from "@/components/app/server";
import { dealsWithRisk } from "@/lib/core";
import { pipelineMetrics, STAGES } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function Deals({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await getSession();
  const { q = "", stage = "", view = "board" } = await searchParams;
  const all = await dealsWithRisk(s.db, s.orgId);
  const { data: accounts } = await s.db.from("accounts").select("id,name").order("name");
  const needle = q.toLowerCase();
  const deals = all.filter((d) => (!stage || d.stage === stage) && (!needle || `${d.name} ${d.accounts?.name ?? ""}`.toLowerCase().includes(needle)));
  const m = pipelineMetrics(deals);
  return (
    <>
      <Title title="Deal pipeline" sub={`${money(m.openValue, s.org.currency)} open · ${money(m.weightedValue, s.org.currency)} weighted`}>
        <Link className="btn-outline !h-10" href={`/app/deals?view=${view === "board" ? "table" : "board"}`}>{view === "board" ? "Table view" : "Board view"}</Link>
        <a className="btn-outline !h-10" href="/api/export/deals">Export CSV</a>
      </Title>
      <form className="mb-4 flex flex-wrap gap-2">
        <input type="hidden" name="view" value={view} />
        <input className="field max-w-xs" name="q" defaultValue={q} placeholder="Search deals or accounts" aria-label="Search" />
        <select className="field max-w-44" name="stage" defaultValue={stage} aria-label="Stage"><option value="">All stages</option>{STAGES.map((x) => <option key={x}>{x}</option>)}</select>
        <button className="btn-outline !h-10">Filter</button>
      </form>
      {!deals.length ? <Empty>{all.length ? "No deals match." : "No deals yet. Add one below or import a CSV."}</Empty> : view === "board" ? (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {STAGES.map((st) => { const col = deals.filter((d) => d.stage === st); return (
            <div key={st} className="w-60 shrink-0 bg-cream p-2">
              <p className="px-1 text-[11px] font-semibold uppercase text-muted">{st} · {col.length}</p>
              {col.map((d) => <Link key={d.id} href={`/app/deals/${d.id}`} className="mt-2 block border border-line bg-white p-3 hover:shadow"><p className="font-semibold">{d.name}</p><p className="text-xs text-muted">{d.accounts?.name}</p><p className="mt-1">{money(d.amount, s.org.currency)}</p>{d.risks.length > 0 && <p className="mt-1 text-[11px] text-[#b42318]">{d.risks[0]}{d.risks.length > 1 && ` +${d.risks.length - 1}`}</p>}</Link>)}
            </div>); })}
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-white"><table className="table-a min-w-[800px]"><thead><tr><th>Deal</th><th>Stage</th><th>Amount</th><th>Close</th><th>Last call</th><th>Risks</th></tr></thead>
          <tbody>{deals.map((d) => <tr key={d.id}><td><Link className="font-semibold text-blue" href={`/app/deals/${d.id}`}>{d.name}</Link></td><td>{d.stage}</td><td>{money(d.amount, s.org.currency)}</td><td>{d.close_date ?? "—"}</td><td>{d.lastCall ?? "—"}</td><td className="text-xs">{d.risks.join(", ") || "—"}</td></tr>)}</tbody></table></div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="New deal">
          <ActionForm action={saveDeal} className="grid gap-3 sm:grid-cols-2">
            <Field label="Deal name" name="name" required /><Select label="Account" name="account_id" options={accounts ?? []} blank="None" />
            <Field label="Amount" name="amount" type="number" min="0" step="0.01" /><Select label="Stage" name="stage" options={STAGES.map((x) => ({ id: x, name: x }))} />
            <Field label="Close date" name="close_date" type="date" />
            <div className="self-end"><Submit>Create deal</Submit></div>
          </ActionForm>
        </Panel>
        <Panel title="Import deals from CSV">
          <p className="mb-3 text-xs text-muted">Columns: name, account, stage, amount, close_date, next_step.</p>
          <ActionForm action={importCsv} className="flex flex-wrap items-center gap-3"><input type="hidden" name="table" value="deals" /><input type="file" name="file" accept=".csv" required /><Submit>Import</Submit></ActionForm>
        </Panel>
      </div>
    </>
  );
}
