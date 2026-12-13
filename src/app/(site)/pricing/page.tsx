import Link from "next/link";
import type { Metadata } from "next";
import { Cta, Faq, Heading, Section } from "@/components/sections";
import { Arrow } from "@/components/Arrow";
import { CREDIT_COST, PLANS, PLAN_LIST, TRIAL_DAYS } from "@/lib/plans";

export const metadata: Metadata = { title: "Pricing", description: "Free, $47 and $57 monthly workspace plans for MeetLoop." };

type Cell = boolean | string;
const all: Cell[] = [true, true, true];
const paid: Cell[] = [false, true, true];
const pro: Cell[] = [false, false, true];
const table: [string, [string, Cell[]][]][] = [
  ["Limits", [["Processed calls per month", PLAN_LIST.map((p) => String(p.calls))], ["AI credits per month", PLAN_LIST.map((p) => p.credits.toLocaleString("en-US"))], ["Users", PLAN_LIST.map((p) => String(p.seats))], ["Booking pages", ["1", "Unlimited*", "Unlimited*"]]]],
  ["AI Meeting Assistant", [["Transcript paste and caption import", all], ["Audio upload and transcription", paid], ["Structured AI notes", all], ["Action items and tasks", all], ["Follow-up email drafts", all], ["CRM update suggestions", all], ["Ask MeetLoop", all], ["Pre-meeting briefs", all], ["Snippet collections", all], ["Custom templates", paid]]],
  ["Scheduler & Lead Router", [["1:1 booking pages", all], ["Round-robin booking", paid], ["Calendar files and reminders", all], ["Qualification forms and routing rules", pro]]],
  ["Conversation Intelligence", [["Talk patterns", pro], ["AI call scoring", pro], ["Coaching reviews", pro], ["Smart trackers", pro], ["Battlecards and live answers", pro]]],
  ["Revenue Intelligence", [["Deal pipeline and risk flags", all], ["Forecasting", pro], ["Win-loss analysis", pro], ["Churn signals", pro], ["Quota attainment", pro]]],
  ["Platform", [["CSV import and export", all], ["Slack delivery", paid], ["Agent builder", pro], ["API, webhooks and MCP", pro]]],
];
const mark = (c: Cell) => (c === true ? <span className="font-bold text-leaf">✓</span> : c === false ? <span className="text-soft">—</span> : c);
const addons = [["Conversation Intelligence", "◎", "bg-grape", "Scorecards, coaching, trackers and live answers.", "/conversation-intelligence"], ["Revenue Intelligence", "↗", "bg-leaf", "Forecasting, win-loss and churn signals.", "/revenue-intelligence"], ["Lead Router", "◷", "bg-[#14a7ee]", "Qualification forms and routing rules.", "/scheduler-lead-router/lead-routing"]];

export default function Pricing() {
  return (
    <>
      <section className="dot-grid bg-ink pb-56 pt-16 text-center text-white">
        <div className="wrap">
          <h1 className="h1-sm mx-auto max-w-4xl">Clear, flat pricing that keeps the capable features within reach</h1>
          <ul className="mx-auto mt-10 grid max-w-3xl gap-4 text-left sm:grid-cols-2">{[`${TRIAL_DAYS}-day trial of Pro features on new workspaces`, "No card needed to start", "One price per workspace, not per seat", "Cancel any month"].map((x) => <li key={x} className="flex gap-3"><span className="text-[#10b981]">✓</span>{x}</li>)}</ul>
        </div>
      </section>

      <div className="wrap -mt-44 pb-16">
        <div className="grid gap-4 lg:grid-cols-[repeat(3,1fr)_280px]">
          {PLAN_LIST.map((p) => (
            <div key={p.id} className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-lg ${p.popular ? "border-2 border-brand" : "border-line"}`}>
              {p.popular && <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-4 py-1 font-head text-xs font-semibold text-white">Most popular</span>}
              <h2 className="font-head text-2xl">{p.name}</h2>
              <p className="mt-4 font-head text-5xl font-semibold">${p.price}</p>
              <p className="mt-2 text-sm text-muted">Per workspace per month.{p.price ? " Billed monthly." : " Free for good."}</p>
              <p className="mt-4 min-h-12 text-sm">{p.blurb}</p>
              <Link href={p.price ? `/signup?plan=${p.id}` : "/signup"} className={`${p.popular ? "btn btn-arrow" : "btn-ghost"} mt-5 w-full`}>{p.price ? `Choose ${p.name}` : "Start for free"}{p.popular && <Arrow />}</Link>
              <p className="mt-6 text-sm font-semibold">{p.id === "free" ? "Includes:" : `Everything in ${p.id === "pro" ? PLANS.starter.name : PLANS.free.name}, plus:`}</p>
              <ul className="mt-3 space-y-2.5 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2.5"><span className="text-leaf">✓</span>{f}</li>)}</ul>
            </div>
          ))}
          <div className="rounded-2xl border border-line bg-white p-5 shadow-lg">
            <p className="rounded-full bg-[#e9fdf6] py-1 text-center font-head text-xs font-semibold text-leaf">＋ Revenue modules in Pro</p>
            {addons.map(([name, icon, bg, text, href]) => (
              <div key={name} className="border-b border-line py-5 last:border-0">
                <p className="flex items-center gap-2 font-head font-semibold"><span className={`grid size-7 place-items-center rounded-lg text-white ${bg}`}>{icon}</span>{name}</p>
                <p className="mt-2 text-sm text-muted">{text}</p>
                <Link href={href} className="mt-2 inline-block text-sm font-semibold text-brand">Learn more →</Link>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-soft">Payments are handled by Stripe. A paid plan switches on once Stripe confirms the payment. *Fair-use ceiling applies.</p>
      </div>

      <Section tone="mist">
        <Heading title="Compare our plans" />
        <div className="mt-10 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="table-a min-w-[640px]">
            <thead><tr><th>Feature</th>{PLAN_LIST.map((p) => <th key={p.id} className="!text-sm">{p.name} · ${p.price}</th>)}</tr></thead>
            {table.map(([group, rows]) => (
              <tbody key={group}>
                <tr><td colSpan={4} className="bg-mist font-head font-semibold">{group}</td></tr>
                {rows.map(([label, cells]) => <tr key={label}><td>{label}</td>{cells.map((c, i) => <td key={i}>{mark(c)}</td>)}</tr>)}
              </tbody>
            ))}
          </table>
        </div>
      </Section>

      <Section>
        <Heading chip="AI credits" title="How do credits work?" text="Things you ask for use credits. Notes and tasks created when a call is processed do not." />
        <div className="mx-auto mt-10 grid max-w-3xl gap-5 md:grid-cols-2">
          <div className="card"><h3 className="font-head text-lg">Uses credits</h3><ul className="mt-4 space-y-2 text-sm">{([["Ask MeetLoop question", "ask"], ["Pre-meeting brief", "brief"], ["Coaching review", "coaching"], ["Call score", "score"], ["Next-move plan", "play"], ["Business case", "business_case"], ["Agent run", "agent"], ["Live answer", "guidance"], ["Email rewrite", "rewrite"]] as const).map(([a, k]) => <li key={a} className="flex justify-between border-b border-line pb-2"><span>{a}</span><b>{CREDIT_COST[k]}</b></li>)}</ul></div>
          <div className="card"><h3 className="font-head text-lg">Does not use credits</h3><ul className="mt-4 space-y-2 text-sm">{["AI notes per processed call", "First follow-up draft per call", "Task capture", "CRM suggestions", "Talk patterns and trackers", "Forecast and analytics", "Bookings and routing"].map((x) => <li key={x} className="border-b border-line pb-2">{x}</li>)}</ul></div>
        </div>
      </Section>

      <Section tone="mist">
        <Heading title="Frequently asked questions" />
        <div className="mt-10"><Faq items={[
          ["Is the price per user?", "No. It is per workspace, with a user limit on each plan."],
          ["How does the trial work?", `A new workspace can use Pro features for ${TRIAL_DAYS} days with Free usage limits. It then stays on Free unless you upgrade.`],
          ["How do I upgrade?", "Choose a plan on the Billing page. You pay through Stripe and the plan activates when Stripe notifies us."],
          ["What happens if I run out of credits?", "Credit-based actions pause until next month or an upgrade. Your data stays available."],
          ["Do unused credits roll over?", "No, they reset on the first of each month."],
          ["Is there annual billing?", "Not at the moment. Plans are monthly."],
        ]} /></div>
      </Section>
      <Cta />
    </>
  );
}
