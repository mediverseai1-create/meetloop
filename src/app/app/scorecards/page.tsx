import Link from "next/link";
import { createScorecard, runScore } from "@/app/actions/revenue";
import { ProGate } from "@/components/app/gate";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Empty, Field, Panel, Select, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

type Item = { criterion: string; score: number; evidence: string; advice: string };

export default async function Scorecards() {
  const s = await getSession();
  const [cards, calls, scores] = await Promise.all([
    s.db.from("scorecards").select("*").order("created_at"),
    s.db.from("calls").select("id,title").eq("status", "ready").order("call_date", { ascending: false }).limit(100),
    s.db.from("call_scores").select("*, calls(title), scorecards(name)").order("created_at", { ascending: false }).limit(30),
  ]);
  return (
    <>
      <Title title="Scorecards" sub="Rate calls against your own criteria. Totals are calculated from the ratings." />
      {!s.plan.insights ? <ProGate what="Call scoring" /> : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Score a call (10 credits)">
              {cards.data?.length && calls.data?.length ? <ActionForm action={runScore} className="space-y-3">
                <Select label="Scorecard" name="scorecard_id" options={cards.data} />
                <Select label="Call" name="call_id" options={calls.data.map((c) => ({ id: c.id, name: c.title }))} />
                <Submit>Score call</Submit>
              </ActionForm> : <Empty>You need a scorecard and a processed <Link className="text-blue" href="/app/calls/new">call</Link>.</Empty>}
            </Panel>
            <Panel title="New scorecard">
              <ActionForm action={createScorecard} reset className="space-y-3">
                <Field label="Name" name="name" defaultValue="Discovery" required />
                <label className="block"><span className="label">One criterion per line (up to 12)</span><textarea className="field" name="criteria" rows={5} required defaultValue={"Agreed an agenda\nQuantified the problem\nIdentified the decision maker\nExplored budget\nBooked a dated next step"} /></label>
                <Submit>Save scorecard</Submit>
              </ActionForm>
              <ul className="mt-4 space-y-1">{(cards.data ?? []).map((c) => <li key={c.id} className="flex justify-between"><span>{c.name} <span className="text-muted">· {c.criteria.length} criteria</span></span><Delete table="scorecards" id={c.id} /></li>)}</ul>
            </Panel>
          </div>
          <Panel title="Results">
            {scores.data?.length ? <div className="space-y-3">{scores.data.map((r, i) => (
              <details key={r.id} open={i === 0} className="rounded-xl border border-line p-4">
                <summary className="flex cursor-pointer justify-between gap-3 font-semibold"><span>{r.calls?.title} · {r.scorecards?.name}</span><span className="text-grape">{r.total}%</span></summary>
                <ul className="mt-3 space-y-3">{(r.items as Item[]).map((x) => <li key={x.criterion}><p className="font-semibold">{x.criterion} · {x.score}/5</p><p className="text-muted">“{x.evidence}”</p><p>{x.advice}</p></li>)}</ul>
              </details>
            ))}</div> : <p className="text-muted">No calls scored yet.</p>}
          </Panel>
        </div>
      )}
    </>
  );
}
