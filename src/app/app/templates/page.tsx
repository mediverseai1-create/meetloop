import { addRecord } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Field, Panel, Select, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

const KINDS = [{ id: "prompt", name: "Saved prompt" }, { id: "email_template", name: "Email template" }, { id: "summary_template", name: "Summary headings" }, { id: "play", name: "Sales play" }];

export default async function Templates() {
  const s = await getSession();
  const { data } = await s.db.from("library_items").select("*").order("kind").order("name");
  return (
    <>
      <Title title="Templates" sub="Saved prompts appear on the home page; email templates when drafting. Workspace-wide summary focus is set in Settings." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Your library">{data?.length ? <ul className="space-y-3">{data.map((x) => <li key={x.id} className="border border-line p-3"><div className="flex justify-between gap-3"><b>{x.name}</b><Delete table="library_items" id={x.id} /></div><p className="text-xs text-blue">{KINDS.find((k) => k.id === x.kind)?.name}</p><p className="mt-1 whitespace-pre-wrap text-muted">{x.body}</p></li>)}</ul> : <p className="text-muted">Nothing saved yet.</p>}</Panel>
        <Panel title="New item"><ActionForm action={addRecord} reset className="space-y-3"><input type="hidden" name="table" value="library_items" /><Select label="Type" name="kind" options={KINDS} /><Field label="Name" name="name" required /><label className="block"><span className="label">Text</span><textarea className="field" name="body" rows={6} required /></label><Submit>Save</Submit></ActionForm></Panel>
      </div>
    </>
  );
}
