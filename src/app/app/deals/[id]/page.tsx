import Link from "next/link";
import { notFound } from "next/navigation";
import { addRecord, saveDeal } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Docs, Field, Generate, money, Panel, Select, TaskList, Title } from "@/components/app/server";
import { dealsWithRisk } from "@/lib/core";
import { STAGES } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  const { id } = await params;
  const deal = (await dealsWithRisk(s.db, s.orgId)).find((d) => d.id === id);
  if (!deal) notFound();
  const [calls, tasks, contacts, docs, accounts] = await Promise.all([
    s.db.from("calls").select("id,title,call_date,status,summary").eq("deal_id", id).order("call_date", { ascending: false }),
    s.db.from("tasks").select("*").eq("deal_id", id).order("done").order("due_date"),
    s.db.from("contacts").select("*").eq("deal_id", id).order("name"),
    s.db.from("outputs").select("*").eq("deal_id", id).order("created_at", { ascending: false }),
    s.db.from("accounts").select("id,name").order("name"),
  ]);
  const { data: members } = await s.db.from("memberships").select("user_id,full_name,email");
  const only = [{ id, name: deal.name }];
  return (
    <>
      <Title title={deal.name} sub={`${deal.accounts?.name ?? "No account"} · ${deal.stage} · ${money(deal.amount, s.org.currency)}`}>
        <Link className="btn-navy !h-10" href={`/app/calls/new?deal=${id}`}>+ Add a call</Link>
        <Delete table="deals" id={id} back="/app/deals" label="Delete deal" />
      </Title>
      <Panel title="Deal checks" className="mb-6">{deal.risks.length ? <p className="flex flex-wrap gap-2">{deal.risks.map((r) => <span key={r} className="bg-[#fee4e2] px-2 py-1 text-xs text-[#b42318]">{r}</span>)}</p> : <p className="text-muted">No rule-based risks on this deal.</p>}</Panel>
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <Panel title="Record">
            <ActionForm key={deal.updated_at} action={saveDeal} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="id" value={id} />
              <Field label="Deal name" name="name" defaultValue={deal.name} required /><Select label="Account" name="account_id" options={accounts.data ?? []} value={deal.account_id} blank="None" />
              <Field label="Amount" name="amount" type="number" min="0" step="0.01" defaultValue={deal.amount} /><Select label="Stage" name="stage" options={STAGES.map((x) => ({ id: x, name: x }))} value={deal.stage} />
              <Field label="Close date" name="close_date" type="date" defaultValue={deal.close_date ?? ""} /><Field label="Next step" name="next_step" defaultValue={deal.next_step} />
              <Field label="Decision maker" name="decision_maker" defaultValue={deal.decision_maker} /><Field label="Budget" name="budget" defaultValue={deal.budget} />
              <Field label="Decision process" name="decision_process" defaultValue={deal.decision_process} /><Field label="Competitor" name="competitor" defaultValue={deal.competitor} />
              <Select label="Owner" name="owner_id" options={(members ?? []).map((m) => ({ id: m.user_id, name: m.full_name || m.email }))} value={(deal as { owner_id?: string }).owner_id} blank="Unassigned" />
              <div className="self-end"><Submit>Save deal</Submit></div>
            </ActionForm>
          </Panel>
          <Panel title="Follow-up emails"><Docs docs={(docs.data ?? []).filter((d) => d.kind === "email")} empty="Draft one from any call on this deal." /></Panel>
          <Panel title="Pre-meeting brief (10 credits)"><div className="mb-4"><Generate kind="brief" field="deal_id" options={only} label="Deal" cta="Create brief" /></div><Docs docs={(docs.data ?? []).filter((d) => d.kind === "brief")} /></Panel>
          <Panel title="Next best moves (10 credits)"><div className="mb-4"><Generate kind="play" field="deal_id" options={only} label="Deal" cta="Suggest moves" /></div><Docs docs={(docs.data ?? []).filter((d) => d.kind === "play")} /></Panel>
          <Panel title="Business case (15 credits)"><div className="mb-4"><Generate kind="business_case" field="deal_id" options={only} label="Deal" cta="Draft" /></div><Docs docs={(docs.data ?? []).filter((d) => d.kind === "business_case")} /></Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Calls">{calls.data?.length ? <ul className="space-y-3">{calls.data.map((c) => <li key={c.id}><Link className="font-semibold text-blue" href={`/app/calls/${c.id}`}>{c.title}</Link><p className="text-xs text-muted">{c.call_date} · {c.summary?.outcome ?? c.status}</p></li>)}</ul> : <p className="text-muted">No calls yet.</p>}</Panel>
          <Panel title="Tasks"><TaskList tasks={tasks.data ?? []} />
            <ActionForm action={addRecord} reset className="mt-3 flex flex-wrap gap-2"><input type="hidden" name="table" value="tasks" /><input type="hidden" name="deal_id" value={id} /><input className="field min-w-0 flex-1" name="title" placeholder="New task" aria-label="New task" required /><input className="field !w-40" type="date" name="due_date" aria-label="Due date" /><Submit>Add</Submit></ActionForm></Panel>
          <Panel title="People">
            <ul className="space-y-2">{(contacts.data ?? []).map((c) => <li key={c.id} className="flex justify-between gap-3"><span><b>{c.name}</b><span className="block text-xs text-muted">{[c.title, c.role, c.email].filter(Boolean).join(" · ")}</span></span><Delete table="contacts" id={c.id} label="Remove" /></li>)}</ul>
            <ActionForm action={addRecord} reset className="mt-3 grid gap-2 sm:grid-cols-2"><input type="hidden" name="table" value="contacts" /><input type="hidden" name="deal_id" value={id} /><input type="hidden" name="account_id" value={deal.account_id ?? ""} /><Field label="Name" name="name" required /><Field label="Title" name="title" /><Field label="Email" name="email" type="email" /><div className="self-end"><Submit>Add person</Submit></div></ActionForm>
          </Panel>
        </div>
      </div>
    </>
  );
}
