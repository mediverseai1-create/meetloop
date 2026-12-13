import { money, Panel, Title } from "@/components/app/server";
import { pipelineMetrics } from "@/lib/logic";
import { getSession } from "@/lib/session";

function Bars({ data, format = String }: { data: [string, number][]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <ul className="space-y-2">
      {data.map(([label, value]) => (
        <li key={label} className="grid grid-cols-[100px_1fr_auto] items-center gap-3" title={`${label}: ${format(value)}`}>
          <span className="text-xs text-muted">{label}</span>
          <span className="h-4 bg-cream"><span className="block h-4 bg-bright" style={{ width: `${(value / max) * 100}%` }} /></span>
          <span className="text-xs tabular-nums">{format(value)}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function Analytics() {
  const s = await getSession();
  const [deals, calls, tasks, usage] = await Promise.all([
    s.db.from("deals").select("stage,amount"), s.db.from("calls").select("call_date"),
    s.db.from("tasks").select("done"), s.db.from("usage_events").select("kind,credits,created_at").order("created_at", { ascending: false }).limit(2000),
  ]);
  const m = pipelineMetrics(deals.data ?? []);
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - (5 - i)); return d.toISOString().slice(0, 7); });
  const done = (tasks.data ?? []).filter((t) => t.done).length;
  const byKind = new Map<string, number>();
  for (const u of usage.data ?? []) if (u.created_at.slice(0, 7) === months[5] && u.credits) byKind.set(u.kind, (byKind.get(u.kind) ?? 0) + u.credits);
  return (
    <>
      <Title title="Analytics" sub="All figures are calculated from your records." />
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {[["Won value", money(m.wonValue, s.org.currency)], ["Win rate", m.winRate === null ? "—" : `${m.winRate}%`], ["Calls", String(calls.data?.length ?? 0)], ["Tasks completed", `${done} / ${tasks.data?.length ?? 0}`]].map(([a, b]) => <div key={a} className="card"><p className="text-xs text-muted">{a}</p><p className="serif mt-1 text-3xl">{b}</p></div>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Value by stage"><Bars data={m.byStage.map((x) => [x.stage, x.value])} format={(n) => money(n, s.org.currency)} /></Panel>
        <Panel title="Deals by stage"><Bars data={m.byStage.map((x) => [x.stage, x.count])} /></Panel>
        <Panel title="Calls per month"><Bars data={months.map((mo) => [mo, (calls.data ?? []).filter((c) => c.call_date.startsWith(mo)).length])} /></Panel>
        <Panel title="Credits used this month">{byKind.size ? <Bars data={[...byKind]} /> : <p className="text-muted">No credits used yet.</p>}</Panel>
      </div>
    </>
  );
}
