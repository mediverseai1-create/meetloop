import Link from "next/link";
import { askQuestion, clearChat } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { money, Panel, TaskList } from "@/components/app/server";
import { dealsWithRisk } from "@/lib/core";
import { pipelineMetrics } from "@/lib/logic";
import { getSession } from "@/lib/session";

export default async function Home() {
  const s = await getSession();
  const [chat, deals, tasks, pending, prompts] = await Promise.all([
    s.db.from("chat_messages").select("*").eq("user_id", s.user.id).order("created_at", { ascending: false }).limit(20),
    dealsWithRisk(s.db, s.orgId),
    s.db.from("tasks").select("*, deals(name)").eq("done", false).order("due_date", { ascending: true, nullsFirst: false }).limit(6),
    s.db.from("field_suggestions").select("id,call_id,field,new_value, deals(name)").eq("status", "pending").limit(5),
    s.db.from("library_items").select("id,name,body").eq("kind", "prompt").limit(6),
  ]);
  const messages = [...(chat.data ?? [])].reverse();
  const m = pipelineMetrics(deals);
  const atRisk = deals.filter((d) => d.risks.length >= 2).slice(0, 5);
  const hour = new Date().getUTCHours();
  const starters = [...(prompts.data ?? []).map((p) => p.body), "Which open deals need attention and why?", "What objections came up recently?", "What did we promise that is still open?"].slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="card p-6 lg:p-10">
        <p className="text-center text-xl font-semibold">{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}, {s.member.full_name.split(" ")[0] || "there"}</p>
        {messages.length > 0 && (
          <div className="mx-auto mt-6 max-h-[420px] max-w-3xl space-y-4 overflow-y-auto">
            {messages.map((x) => x.role === "user"
              ? <p key={x.id} className="ml-auto w-fit max-w-[80%] bg-cream p-3">{x.content}</p>
              : <div key={x.id} className="border border-line p-3"><p className="whitespace-pre-wrap leading-6">{x.content}</p>
                  {x.sources?.length > 0 && <p className="mt-2 flex flex-wrap gap-2">{x.sources.map((c: { label: string; href: string }, i: number) => <Link key={c.href} href={c.href} className="border border-line bg-paper px-2 py-0.5 text-xs text-blue">[{i + 1}] {c.label}</Link>)}</p>}
                </div>)}
          </div>
        )}
        <ActionForm action={askQuestion} reset className="mx-auto mt-6 max-w-3xl border border-[#c9c2f5] p-3 shadow-[0_6px_24px_rgb(75_63_209/.12)]">
          <textarea name="question" required rows={2} className="w-full resize-none outline-none" placeholder="Ask MeetLoop about any call, deal or follow-up" aria-label="Your question" />
          <div className="flex flex-wrap items-center gap-2">
            <select name="deal_id" className="border border-line bg-cream px-2 py-1 text-xs" aria-label="Scope"><option value="">All deals</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
            <span className="text-xs text-muted">5 credits</span>
            <Submit className="btn-navy ml-auto !h-9">Ask ↑</Submit>
          </div>
        </ActionForm>
        <div className="mx-auto mt-3 flex max-w-3xl flex-wrap justify-center gap-2">
          {starters.map((q) => <ActionForm key={q} action={askQuestion}><input type="hidden" name="question" value={q} /><Submit className="cursor-pointer rounded-full border border-[#c9c2f5] px-3 py-1.5 text-xs">{q.slice(0, 60)}</Submit></ActionForm>)}
          {messages.length > 0 && <form action={clearChat}><Submit className="cursor-pointer px-3 py-1.5 text-xs text-muted underline">Clear conversation</Submit></form>}
        </div>
      </div>

      {!deals.length && (
        <Panel title="Get started">
          <ol className="list-decimal space-y-1 pl-5"><li><Link className="text-blue" href="/app/deals">Create or import a deal</Link></li><li><Link className="text-blue" href="/app/calls/new">Add your first call</Link></li><li>Review the summary, approve updates and send the follow-up</li></ol>
        </Panel>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[["Open pipeline", money(m.openValue, s.org.currency), `${m.openCount} deals`], ["Weighted", money(m.weightedValue, s.org.currency), "by stage probability"], ["Win rate", m.winRate === null ? "—" : `${m.winRate}%`, `${m.wonCount} won, ${m.lostCount} lost`]].map(([a, b, c]) => <div key={a} className="card"><p className="text-xs text-muted">{a}</p><p className="serif mt-1 text-3xl">{b}</p><p className="text-xs text-muted">{c}</p></div>)}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Open tasks"><TaskList tasks={tasks.data ?? []} /></Panel>
        <div className="space-y-6">
          <Panel title="Deals needing attention">
            {atRisk.length ? <ul className="space-y-2">{atRisk.map((d) => <li key={d.id}><Link className="font-semibold text-blue" href={`/app/deals/${d.id}`}>{d.name}</Link><p className="text-xs text-muted">{d.risks.join(" · ")}</p></li>)}</ul> : <p className="text-muted">Nothing flagged.</p>}
          </Panel>
          <Panel title="Updates waiting for approval">
            {pending.data?.length ? <ul className="space-y-2">{pending.data.map((p) => <li key={p.id}><Link className="text-blue" href={`/app/calls/${p.call_id}`}>{(p.deals as unknown as { name: string })?.name}: {p.field.replace("_", " ")} → {p.new_value}</Link></li>)}</ul> : <p className="text-muted">All caught up.</p>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
