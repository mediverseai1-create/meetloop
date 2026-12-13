import { addRecord } from "@/app/actions/app";
import { runAgent } from "@/app/actions/revenue";
import { ProGate } from "@/components/app/gate";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Docs, Empty, Field, Panel, Select, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Agents() {
  const s = await getSession();
  const [agents, deals, runs] = await Promise.all([
    s.db.from("library_items").select("*").eq("kind", "agent").order("name"),
    s.db.from("deals").select("id,name").order("updated_at", { ascending: false }),
    s.db.from("outputs").select("*").eq("kind", "agent").order("created_at", { ascending: false }).limit(20),
  ]);
  return (
    <>
      <Title title="Agents" sub="Save an instruction once and run it against a deal or the whole workspace. Agents write documents; they never change records." />
      {!s.plan.insights ? <ProGate what="Agent builder" /> : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Run an agent (10 credits)">
              {agents.data?.length ? <ActionForm action={runAgent} className="space-y-3"><Select label="Agent" name="agent_id" options={agents.data} /><Select label="Deal" name="deal_id" options={deals.data ?? []} blank="Whole workspace" /><Submit>Run</Submit></ActionForm> : <Empty>Create your first agent.</Empty>}
            </Panel>
            <Panel title="Agent builder">
              <ActionForm action={addRecord} reset className="space-y-3">
                <input type="hidden" name="table" value="library_items" /><input type="hidden" name="kind" value="agent" />
                <Field label="Name" name="name" placeholder="Renewal checker" required />
                <label className="block"><span className="label">Instructions</span><textarea className="field" name="body" rows={4} required maxLength={4000} placeholder="List every promise we made that is still open, with its owner and date." /></label>
                <Submit>Save agent</Submit>
              </ActionForm>
              <ul className="mt-4 space-y-1">{(agents.data ?? []).map((a) => <li key={a.id} className="flex justify-between"><span>{a.name}</span><Delete table="library_items" id={a.id} /></li>)}</ul>
            </Panel>
          </div>
          <Panel title="Results"><Docs docs={runs.data ?? []} /></Panel>
        </div>
      )}
    </>
  );
}
