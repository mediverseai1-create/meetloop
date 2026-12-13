import Link from "next/link";
import { Empty, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

type Row = { id: string; title: string; summary: Record<string, string[]> | null };

export default async function Insights() {
  const s = await getSession();
  const { data } = await s.db.from("calls").select("id,title,summary").eq("status", "ready").order("call_date", { ascending: false }).limit(200);
  const calls = (data ?? []) as Row[];
  const groups: [string, string][] = [["competitors", "Competitors and alternatives"], ["objections", "Objections"], ["pains", "Pain points"], ["goals", "Goals"], ["buying_signals", "Buying signals"]];
  return (
    <>
      <Title title="Buyer and competitor insights" sub="Gathered from your processed calls. Identical phrases are grouped." />
      {!calls.length ? <Empty>Process a few calls to see themes.</Empty> : (
        <div className="grid gap-6 lg:grid-cols-2">
          {groups.map(([key, label]) => {
            const map = new Map<string, { text: string; calls: Row[] }>();
            for (const c of calls) for (const t of c.summary?.[key] ?? []) {
              const k = t.trim().toLowerCase();
              const e = map.get(k) ?? { text: t, calls: [] };
              if (!e.calls.includes(c)) e.calls.push(c);
              map.set(k, e);
            }
            const top = [...map.values()].sort((a, b) => b.calls.length - a.calls.length).slice(0, 12);
            return (
              <Panel key={key} title={label}>
                {top.length ? <ul className="space-y-2">{top.map((e) => <li key={e.text}><span className="mr-2 bg-cream px-1.5 text-xs">{e.calls.length}</span>{e.text} <Link className="text-xs text-blue" href={`/app/calls/${e.calls[0].id}`}>source</Link></li>)}</ul> : <p className="text-muted">None recorded.</p>}
              </Panel>
            );
          })}
        </div>
      )}
    </>
  );
}
