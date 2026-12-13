import { addRecord } from "@/app/actions/app";
import { ProGate } from "@/components/app/gate";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Field, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";
import Live from "./Live";

export default async function Guidance() {
  const s = await getSession();
  const [cards, deals] = await Promise.all([
    s.db.from("library_items").select("*").eq("kind", "battlecard").order("name"),
    s.db.from("deals").select("id,name").order("updated_at", { ascending: false }),
  ]);
  return (
    <>
      <Title title="Live answers" sub="Battlecards beside an assistant that answers from them. MeetLoop does not listen to your call; you type what you hear." />
      {!s.plan.insights ? <ProGate what="Live answers" /> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Assistant" className="h-fit"><Live deals={deals.data ?? []} /></Panel>
          <Panel title="Battlecards">
            {(cards.data ?? []).map((c) => <details key={c.id} className="border-b border-line py-2"><summary className="cursor-pointer font-semibold">{c.name}</summary><p className="mt-2 whitespace-pre-wrap">{c.body}</p><Delete table="library_items" id={c.id} /></details>)}
            {!cards.data?.length && <p className="text-muted">No battlecards yet.</p>}
            <ActionForm action={addRecord} reset className="mt-4 space-y-3">
              <input type="hidden" name="table" value="library_items" /><input type="hidden" name="kind" value="battlecard" />
              <Field label="Title" name="name" placeholder="Already have a tool" required />
              <label className="block"><span className="label">Your best reply</span><textarea className="field" name="body" rows={4} required maxLength={4000} /></label>
              <Submit>Add battlecard</Submit>
            </ActionForm>
          </Panel>
        </div>
      )}
    </>
  );
}
