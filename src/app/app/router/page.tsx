import Link from "next/link";
import { addRule, clearRules, createRoutingForm } from "@/app/actions/revenue";
import { ProGate } from "@/components/app/gate";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Empty, Field, Panel, Select, Title } from "@/components/app/server";
import type { Rule } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function Router() {
  const s = await getSession();
  const [forms, pages, subs] = await Promise.all([
    s.db.from("routing_forms").select("*").order("created_at", { ascending: false }),
    s.db.from("booking_pages").select("id,name,slug"),
    s.db.from("routing_submissions").select("*, routing_forms(name)").order("created_at", { ascending: false }).limit(30),
  ]);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const options = pages.data ?? [];
  const pageName = (slug: string) => options.find((p) => p.slug === slug)?.name ?? slug;
  return (
    <>
      <Title title="Lead router" sub="Qualify visitors and send them to the right booking page. The first matching rule wins." />
      {!s.plan.insights ? <ProGate what="The lead router" /> : (
        <div className="space-y-6">
          <Panel title="New form">
            {options.length ? <ActionForm action={createRoutingForm} reset className="grid gap-3 md:grid-cols-3">
              <Field label="Form name" name="name" placeholder="Talk to sales" required />
              <label className="block"><span className="label">Questions, one per line (up to 6)</span><textarea className="field" name="questions" rows={3} required defaultValue={"Company size\nRegion"} /></label>
              <Select label="Fallback booking page" name="fallback" options={options} blank="None" />
              <div><Submit>Create form</Submit></div>
            </ActionForm> : <Empty>Create a <Link className="text-blue" href="/app/scheduler">booking page</Link> first.</Empty>}
          </Panel>
          {(forms.data ?? []).map((f) => {
            const rules = f.rules as Rule[];
            return (
              <Panel key={f.id} title={f.name}>
                <Link className="break-all text-blue" href={`/route/${f.slug}`} target="_blank">{site}/route/{f.slug}</Link>
                <ol className="mt-3 list-decimal space-y-1 pl-5">{rules.map((r, i) => <li key={i}>If <b>{r.field}</b> {r.op === "greater" ? "is greater than" : r.op} <b>{r.value}</b> → {pageName(r.page)}</li>)}</ol>
                {!rules.length && <p className="mt-2 text-muted">No rules yet. Everyone goes to the fallback page.</p>}
                <ActionForm action={addRule} reset className="mt-4 grid gap-2 md:grid-cols-5">
                  <input type="hidden" name="form_id" value={f.id} />
                  <Select label="Question" name="field" options={(f.questions as string[]).map((q) => ({ id: q, name: q }))} />
                  <Select label="Condition" name="op" options={[{ id: "equals", name: "equals" }, { id: "contains", name: "contains" }, { id: "greater", name: "greater than" }]} />
                  <Field label="Value" name="value" required />
                  <Select label="Send to" name="page_id" options={options} />
                  <div className="self-end"><Submit>Add rule</Submit></div>
                </ActionForm>
                <div className="mt-3 flex justify-between">
                  <form action={clearRules}><input type="hidden" name="id" value={f.id} /><Submit className="cursor-pointer text-xs text-muted">Clear rules</Submit></form>
                  <Delete table="routing_forms" id={f.id} label="Delete form" />
                </div>
              </Panel>
            );
          })}
          <Panel title="Recent submissions">
            {subs.data?.length ? <div className="overflow-x-auto"><table className="table-a"><thead><tr><th>Who</th><th>Form</th><th>Answers</th><th>Sent to</th></tr></thead><tbody>{subs.data.map((x) => <tr key={x.id}><td>{x.name}<br /><span className="text-muted">{x.email}</span></td><td>{x.routing_forms?.name}</td><td>{Object.entries(x.answers as Record<string, string>).map(([k, v]) => `${k}: ${v}`).join(" · ")}</td><td>{x.page_slug ? pageName(x.page_slug) : "Not routed"}</td></tr>)}</tbody></table></div> : <p className="text-muted">No submissions yet.</p>}
          </Panel>
        </div>
      )}
    </>
  );
}
