import { ProGate } from "@/components/app/gate";
import { money, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

const tally = (items: string[]) => [...items.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 8);

export default async function WinLoss() {
  const s = await getSession();
  const [{ data: deals }, { data: calls }] = await Promise.all([
    s.db.from("deals").select("id,amount,stage,competitor").in("stage", ["won", "lost"]),
    s.db.from("calls").select("deal_id,summary").eq("status", "ready"),
  ]);
  const group = (stage: string) => {
    const list = (deals ?? []).filter((d) => d.stage === stage);
    const ids = new Set(list.map((d) => d.id));
    const mine = (calls ?? []).filter((c) => ids.has(c.deal_id));
    return {
      list, total: list.reduce((t, d) => t + Math.round(Number(d.amount) * 100), 0) / 100,
      objections: tally(mine.flatMap((c) => (c.summary?.objections ?? []) as string[])), pains: tally(mine.flatMap((c) => (c.summary?.pains ?? []) as string[])),
      competitors: tally(list.map((d) => d.competitor as string).filter(Boolean)),
    };
  };
  const won = group("won"), lost = group("lost");
  const closed = won.list.length + lost.list.length;
  return (
    <>
      <Title title="Win-loss analysis" sub="Built from deals marked won or lost and the notes on their calls." />
      {!s.plan.insights ? <ProGate what="Win-loss analysis" /> : !closed ? <Panel><p className="text-muted">Mark deals as won or lost to see the analysis.</p></Panel> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">{[["Win rate", `${Math.round((won.list.length / closed) * 100)}%`], ["Won", `${won.list.length} · ${money(won.total, s.org.currency)}`], ["Lost", `${lost.list.length} · ${money(lost.total, s.org.currency)}`]].map(([a, b]) => <Panel key={a}><p className="text-muted">{a}</p><p className="font-head text-3xl font-semibold">{b}</p></Panel>)}</div>
          {closed < 5 && <p className="text-muted">Only {closed} closed deals so far. Treat patterns with care.</p>}
          <div className="grid gap-6 md:grid-cols-2">{([["Won deals", won], ["Lost deals", lost]] as const).map(([label, g]) => (
            <Panel key={label} title={label}>{([["Objections heard", g.objections], ["Pains raised", g.pains], ["Competitors", g.competitors]] as const).map(([h, rows]) => <div key={h} className="mb-4"><p className="label">{h}</p>{rows.length ? <ul>{rows.map(([t, n]) => <li key={t} className="flex justify-between gap-3 border-b border-line py-1"><span>{t}</span><b>{n}</b></li>)}</ul> : <p className="text-muted">None recorded.</p>}</div>)}</Panel>
          ))}</div>
        </div>
      )}
    </>
  );
}
