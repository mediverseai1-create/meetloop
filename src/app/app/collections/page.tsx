import Link from "next/link";
import { addRecord } from "@/app/actions/app";
import { ActionForm, CopyButtons, Submit } from "@/components/app/ui";
import { Delete, Empty, Field, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Collections() {
  const s = await getSession();
  const { data } = await s.db.from("snippets").select("*").order("created_at", { ascending: false });
  const groups = [...new Set((data ?? []).map((x) => x.collection))];
  return (
    <>
      <Title title="Collections" sub="Moments worth learning from, shared with your workspace. Available on every plan." />
      {!data?.length && <Empty>Save a passage from any call, or add one below.</Empty>}
      {groups.map((g) => (
        <Panel key={g} title={g} className="mb-4">
          <ul className="space-y-3">{data!.filter((x) => x.collection === g).map((x) => <li key={x.id} className="border-l-2 border-sky pl-3"><p>“{x.quote}”</p><p className="text-xs text-muted">{x.note}</p><div className="mt-1 flex items-center gap-4"><CopyButtons text={x.quote} />{x.call_id && <Link className="text-xs text-blue" href={`/app/calls/${x.call_id}`}>Source call</Link>}<Delete table="snippets" id={x.id} /></div></li>)}</ul>
        </Panel>
      ))}
      <Panel className="mt-6 max-w-xl" title="Add a snippet"><ActionForm action={addRecord} reset className="space-y-3"><input type="hidden" name="table" value="snippets" /><label className="block"><span className="label">Passage</span><textarea className="field" name="quote" rows={3} required /></label><Field label="Note" name="note" /><Field label="Collection" name="collection" /><Submit>Save</Submit></ActionForm></Panel>
    </>
  );
}
