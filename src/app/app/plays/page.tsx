import { addRecord } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Docs, Field, Generate, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Plays() {
  const s = await getSession();
  const [deals, docs, plays] = await Promise.all([
    s.db.from("deals").select("id,name").not("stage", "in", "(won,lost)").order("name"),
    s.db.from("outputs").select("*").eq("kind", "play").order("created_at", { ascending: false }).limit(30),
    s.db.from("library_items").select("*").eq("kind", "play").order("name"),
  ]);
  return (
    <>
      <Title title="Sales plays" sub="Team plays, and next-move suggestions that use them. Pro." />
      <Panel className="mb-6" title="Suggest next moves (10 credits)"><Generate kind="play" field="deal_id" options={deals.data ?? []} label="Deal" cta="Suggest moves" /></Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Team plays">
          <ul className="space-y-3">{(plays.data ?? []).map((p) => <li key={p.id} className="border border-line p-3"><div className="flex justify-between gap-3"><b>{p.name}</b><Delete table="library_items" id={p.id} /></div><p className="mt-1 whitespace-pre-wrap text-muted">{p.body}</p></li>)}</ul>
          <ActionForm action={addRecord} reset className="mt-4 space-y-3"><input type="hidden" name="table" value="library_items" /><input type="hidden" name="kind" value="play" /><Field label="Play name" name="name" required /><label className="block"><span className="label">When to use it and what to do</span><textarea className="field" name="body" rows={4} required /></label><Submit>Save play</Submit></ActionForm>
        </Panel>
        <Panel title="Suggestions"><Docs docs={docs.data ?? []} /></Panel>
      </div>
    </>
  );
}
