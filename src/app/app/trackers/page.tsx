import Link from "next/link";
import { createTracker } from "@/app/actions/revenue";
import { ProGate } from "@/components/app/gate";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Field, Panel, Title } from "@/components/app/server";
import { countPhrases, talkStats } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function Trackers({ searchParams }: { searchParams: Promise<{ call?: string }> }) {
  const s = await getSession();
  const [trackers, calls] = await Promise.all([
    s.db.from("trackers").select("*").order("created_at"),
    s.db.from("calls").select("id,title,call_date,transcript").eq("status", "ready").order("call_date", { ascending: false }).limit(60),
  ]);
  const wanted = (await searchParams).call;
  const chosen = calls.data?.find((c) => c.id === wanted) ?? calls.data?.[0];
  const stats = chosen ? talkStats(chosen.transcript) : [];
  return (
    <>
      <Title title="Trackers and talk patterns" sub="Counted directly from transcripts across your 60 most recent calls. No credits used." />
      {!s.plan.insights ? <ProGate what="Smart trackers and talk patterns" /> : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <Panel title="Trackers">
              {trackers.data?.length ? <ul className="divide-y divide-line">{trackers.data.map((t) => {
                const hits = (calls.data ?? []).map((c) => ({ c, n: countPhrases(c.transcript, t.phrases) })).filter((x) => x.n);
                return <li key={t.id} className="py-3">
                  <div className="flex justify-between gap-3"><b>{t.name}</b><span>{hits.reduce((a, x) => a + x.n, 0)} mentions in {hits.length} calls</span></div>
                  <p className="text-xs text-muted">{t.phrases.join(", ")}</p>
                  <p className="mt-1 flex flex-wrap gap-2 text-xs">{hits.slice(0, 6).map((x) => <Link key={x.c.id} className="text-blue" href={`/app/calls/${x.c.id}`}>{x.c.title} ({x.n})</Link>)}</p>
                  <Delete table="trackers" id={t.id} />
                </li>;
              })}</ul> : <p className="text-muted">No trackers yet.</p>}
            </Panel>
            <Panel title="New tracker" className="h-fit">
              <ActionForm action={createTracker} reset className="space-y-3">
                <Field label="Name" name="name" placeholder="Pricing concern" required />
                <label className="block"><span className="label">Phrases, separated by commas</span><textarea className="field" name="phrases" rows={3} placeholder="too expensive, budget, price" required /></label>
                <Submit>Add tracker</Submit>
              </ActionForm>
            </Panel>
          </div>
          <Panel title="Talk patterns">
            {chosen ? <>
              <form className="flex flex-wrap items-end gap-3"><label className="block min-w-60 flex-1"><span className="label">Call</span><select className="field" name="call" defaultValue={chosen.id}>{calls.data!.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label><button className="btn-outline">Show</button></form>
              {stats.length ? <div className="mt-4 overflow-x-auto"><table className="table-a"><thead><tr><th>Speaker</th><th>Share of words</th><th>Turns</th><th>Questions</th><th>Longest turn (words)</th></tr></thead><tbody>{stats.map((x) => <tr key={x.speaker}><td>{x.speaker}</td><td><div className="flex items-center gap-2"><span className="h-2 w-40 rounded-full bg-line"><span className="block h-2 rounded-full bg-grape" style={{ width: `${x.share}%` }} /></span>{x.share}%</div></td><td>{x.turns}</td><td>{x.questions}</td><td>{x.longest}</td></tr>)}</tbody></table></div> : <p className="mt-3 text-muted">This transcript has no “Name: words” lines, so speakers cannot be separated.</p>}
            </> : <p className="text-muted">Add a call to see talk patterns.</p>}
          </Panel>
        </div>
      )}
    </>
  );
}
