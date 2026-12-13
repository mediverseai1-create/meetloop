import Link from "next/link";
import { notFound } from "next/navigation";
import { addRecord, decideSuggestion, draftEmail, reprocessCall } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Docs, Field, Generate, Panel, Select, TaskList, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";
import type { CallSummary } from "@/lib/ai";

export default async function CallPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  const { id } = await params;
  const { data: call } = await s.db.from("calls").select("*, deals(name)").eq("id", id).maybeSingle();
  if (!call) notFound();
  const [sug, tasks, docs, templates] = await Promise.all([
    s.db.from("field_suggestions").select("*").eq("call_id", id).order("created_at"),
    s.db.from("tasks").select("*").eq("call_id", id).order("created_at"),
    s.db.from("outputs").select("*").eq("call_id", id).order("created_at", { ascending: false }),
    s.db.from("library_items").select("id,name").eq("kind", "email_template"),
  ]);
  const sum = call.summary as CallSummary | null;
  const lists: [string, string[] | undefined][] = [["Pain points", sum?.pains], ["Goals", sum?.goals], ["Objections", sum?.objections], ["Competitors", sum?.competitors], ["Buying signals", sum?.buying_signals], ["People", sum?.people.map((p) => [p.name, p.title, p.role].filter(Boolean).join(", "))]];
  return (
    <>
      <Title title={call.title} sub={`${call.call_date}${call.deals ? " · " + call.deals.name : ""}`}>
        {call.deal_id && <Link className="btn-outline !h-10" href={`/app/deals/${call.deal_id}`}>Open deal</Link>}
        <ActionForm action={reprocessCall}><input type="hidden" name="id" value={id} /><Submit className="btn-outline !h-10">Reprocess</Submit></ActionForm>
        <Delete table="calls" id={id} back="/app/calls" />
      </Title>
      {call.status !== "ready" && <p role="alert" className="mb-4 border border-line bg-cream p-4">{call.status === "failed" ? `${call.error} Use Reprocess to try again.` : "Processing was not completed. Use Reprocess."}</p>}
      {sum && (
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="space-y-6">
            <Panel title="Summary"><p className="text-[15px] leading-7">{sum.outcome}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">{lists.map(([h, l]) => <div key={h}><p className="text-[11px] font-semibold uppercase tracking-wide text-blue">{h}</p>{l?.length ? <ul className="mt-1 list-disc pl-4">{l.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="text-muted">Not mentioned</p>}</div>)}</div>
            </Panel>
            <Panel title="Follow-up email">
              <ActionForm action={draftEmail} className="mb-4 flex flex-wrap items-end gap-3">
                <input type="hidden" name="call_id" value={id} />
                <div className="min-w-40 flex-1"><Select label="Tone" name="tone" options={["warm and concise", "formal", "very short", "detailed"].map((x) => ({ id: x, name: x }))} /></div>
                <div className="min-w-40 flex-1"><Select label="Template" name="template_id" options={templates.data ?? []} blank="None" /></div>
                <Submit>Draft follow-up</Submit>
              </ActionForm>
              <Docs docs={(docs.data ?? []).filter((d) => d.kind === "email")} empty="The first draft for a call is free; further drafts use 2 credits." />
            </Panel>
            <Panel title="Coaching review (10 credits)">
              <div className="mb-4"><Generate kind="coaching" field="call_id" options={[{ id, name: call.title }]} label="Call" cta="Review this call" /></div>
              <Docs docs={(docs.data ?? []).filter((d) => d.kind === "coaching")} />
            </Panel>
            <Panel title="Transcript"><details><summary className="cursor-pointer text-blue">Show transcript</summary><p className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap font-mono text-xs leading-6">{call.transcript}</p></details></Panel>
          </div>
          <div className="space-y-6">
            <Panel title="Suggested record updates">
              {!call.deal_id ? <p className="text-muted">Attach calls to a deal to get field suggestions.</p> : !sug.data?.length ? <p className="text-muted">No changes suggested.</p> : (
                <ul className="divide-y divide-line">{sug.data.map((x) => (
                  <li key={x.id} className="py-3">
                    <p className="text-xs uppercase text-muted">{x.field.replaceAll("_", " ")}</p>
                    <p>{x.old_value && x.old_value !== "0" && <span className="text-muted line-through">{x.old_value} </span>}<b>{x.new_value}</b></p>
                    {x.evidence && <p className="text-xs text-muted">“{x.evidence}”</p>}
                    {x.status === "pending" ? (
                      <ActionForm action={decideSuggestion} className="mt-2 flex gap-2"><input type="hidden" name="id" value={x.id} />
                        <button name="decision" value="approve" className="btn-navy !h-8 !px-3 text-xs">Approve</button><button name="decision" value="reject" className="btn-outline !h-8 !px-3 text-xs">Reject</button></ActionForm>
                    ) : <p className="mt-1 text-xs">{x.status === "approved" ? "✓ Approved" : "Rejected"}</p>}
                  </li>))}</ul>
              )}
            </Panel>
            <Panel title="Tasks from this call"><TaskList tasks={tasks.data ?? []} /></Panel>
            <Panel title="Save a snippet">
              <ActionForm action={addRecord} reset className="space-y-3">
                <input type="hidden" name="table" value="snippets" /><input type="hidden" name="call_id" value={id} />
                <label className="block"><span className="label">Passage</span><textarea className="field" name="quote" rows={3} required /></label>
                <Field label="Note" name="note" /><Field label="Collection" name="collection" placeholder="Objections" />
                <Submit>Save</Submit>
              </ActionForm>
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
