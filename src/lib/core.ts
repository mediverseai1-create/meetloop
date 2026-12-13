import "server-only";
import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "./supabase";
import { AiError, analyseCall, answerQuestion, generate } from "./ai";
import { cleanTranscript, dealRisks, pipelineMetrics, STAGES } from "./logic";
import { CREDIT_COST, PLANS, TRIAL_DAYS, type CreditKind, type Plan, type PlanId } from "./plans";

export class UserError extends Error {}

export async function planFor(orgId: string): Promise<Plan> {
  const [{ data }, { data: org }] = await Promise.all([
    supabaseAdmin().from("subscriptions").select("plan,status").eq("org_id", orgId).maybeSingle(),
    supabaseAdmin().from("organizations").select("created_at").eq("id", orgId).maybeSingle(),
  ]);
  const plan = PLANS[(data?.status === "active" ? data.plan : "free") as PlanId];
  return plan.id === "free" && org && Date.now() - Date.parse(org.created_at) < TRIAL_DAYS * 86400000 ? { ...plan, insights: true } : plan;
}

export async function spend(orgId: string, kind: CreditKind | "call", plan: Plan) {
  const cost = kind === "call" ? 0 : CREDIT_COST[kind];
  const { data, error } = await supabaseAdmin().rpc("consume_usage", { o: orgId, k: kind, cost, lim: kind === "call" ? plan.calls : plan.credits });
  if (error) throw new Error(error.message);
  if (!data) throw new UserError(kind === "call" ? `You have used all ${plan.calls} calls on the ${plan.name} plan this month. Upgrade in Billing.` : `Not enough credits left this month (this needs ${cost}). Upgrade in Billing.`);
}

/** Posts an event to the workspace's webhooks and Slack. Failures never block the user. */
export async function emit(orgId: string, event: string, data: Record<string, unknown>, slackText?: string) {
  const admin = supabaseAdmin();
  const [{ data: hooks }, { data: org }, plan] = await Promise.all([
    admin.from("webhooks").select("url,secret").eq("org_id", orgId),
    admin.from("organizations").select("slack_webhook_url").eq("id", orgId).single(),
    planFor(orgId),
  ]);
  const body = JSON.stringify({ event, data, sent_at: new Date().toISOString() });
  const jobs: Promise<unknown>[] = [];
  const post = (url: string, payload: string, headers: Record<string, string> = {}) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: payload, redirect: "error", signal: AbortSignal.timeout(5000) });
  if (plan.api) for (const h of hooks ?? []) jobs.push(post(h.url, body, { "X-MeetLoop-Signature": createHmac("sha256", h.secret).update(body).digest("hex") }));
  if (slackText && plan.id !== "free" && org?.slack_webhook_url) jobs.push(post(org.slack_webhook_url, JSON.stringify({ text: slackText })));
  await Promise.allSettled(jobs);
}

/** Analyses a stored call and writes summary, tasks and pending field suggestions. `db` must be scoped or org-filtered. */
export async function processCall(db: SupabaseClient, orgId: string, callId: string) {
  const { data: call } = await db.from("calls").select("*").eq("org_id", orgId).eq("id", callId).single();
  if (!call) throw new UserError("Call not found.");
  const [{ data: deal }, { data: org }] = await Promise.all([
    call.deal_id ? db.from("deals").select("*").eq("org_id", orgId).eq("id", call.deal_id).single() : Promise.resolve({ data: null }),
    db.from("organizations").select("summary_focus").eq("id", orgId).single(),
  ]);
  const { data: headings } = await db.from("library_items").select("body").eq("org_id", orgId).eq("kind", "summary_template").limit(5);
  await db.from("calls").update({ status: "processing", error: null }).eq("org_id", orgId).eq("id", callId);
  try {
    const summary = await analyseCall(cleanTranscript(call.transcript).slice(0, 150_000), {
      date: call.call_date, focus: [org?.summary_focus, ...(headings ?? []).map((h) => h.body)].filter(Boolean).join("; "), deal: deal ? `It concerns the opportunity "${deal.name}".` : "",
    });
    await db.from("calls").update({ status: "ready", summary }).eq("org_id", orgId).eq("id", callId);

    const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
    await db.from("tasks").delete().eq("org_id", orgId).eq("call_id", callId).eq("done", false);
    if (summary.actions.length) await db.from("tasks").insert(summary.actions.slice(0, 30).map((a) => ({
      org_id: orgId, call_id: callId, deal_id: call.deal_id, title: a.title.slice(0, 300) || "Follow up", owner: a.owner, due_date: isDate(a.due_date) ? a.due_date : null,
    })));

    await db.from("field_suggestions").delete().eq("org_id", orgId).eq("call_id", callId).eq("status", "pending");
    if (deal) {
      const rows = summary.fields.flatMap((f) => {
        let value = f.value.trim();
        if (f.field === "amount") value = value.replace(/[^\d.]/g, "");
        if (f.field === "amount" && !(Number(value) > 0 && Number(value) < 1e11)) return [];
        if (f.field === "stage") value = value.toLowerCase();
        if (f.field === "stage" && !(STAGES as readonly string[]).includes(value)) return [];
        if (f.field === "close_date" && !isDate(value)) return [];
        const old = String(deal[f.field] ?? "");
        if (!value || old === value || (f.field === "amount" && Number(old) === Number(value))) return [];
        return [{ org_id: orgId, call_id: callId, deal_id: deal.id, field: f.field, old_value: old, new_value: value.slice(0, 500), evidence: f.evidence.slice(0, 1000) }];
      });
      if (rows.length) await db.from("field_suggestions").insert(rows);
      for (const p of summary.people.slice(0, 10)) {
        if (!p.name || /^speaker\b/i.test(p.name)) continue;
        const { data: exists } = await db.from("contacts").select("id").eq("org_id", orgId).eq("deal_id", deal.id).ilike("name", p.name.replace(/[%_\\]/g, "\\$&")).limit(1);
        // Only the buyer side belongs in contacts.
        if (!exists?.length && !/seller|account executive|our /i.test(p.role)) await db.from("contacts").insert({ org_id: orgId, deal_id: deal.id, account_id: deal.account_id, name: p.name.slice(0, 160), title: p.title.slice(0, 160), role: p.role.slice(0, 160) });
      }
    }
    await db.from("notifications").insert({ org_id: orgId, message: `"${call.title}" is ready to review`, href: `/app/calls/${callId}` });
    await emit(orgId, "call.processed", { id: callId, title: call.title, deal_id: call.deal_id, summary }, `*${call.title}*\n${summary.outcome}`);
  } catch (e) {
    const message = e instanceof AiError ? e.message : "Processing failed.";
    if (!(e instanceof AiError)) console.error(e);
    await db.from("calls").update({ status: "failed", error: message }).eq("org_id", orgId).eq("id", callId);
  }
}

/** Compact, org-scoped context for AI prompts. Totals are computed here, not by the model. */
export async function buildContext(db: SupabaseClient, orgId: string, dealId?: string | null) {
  const deals = db.from("deals").select("*, accounts(name)").eq("org_id", orgId).order("updated_at", { ascending: false }).limit(80);
  const calls = db.from("calls").select("id,title,call_date,deal_id,summary,transcript").eq("org_id", orgId).eq("status", "ready").order("call_date", { ascending: false }).limit(dealId ? 15 : 30);
  const tasks = db.from("tasks").select("title,owner,due_date,deal_id").eq("org_id", orgId).eq("done", false).limit(80);
  const contacts = db.from("contacts").select("name,title,role,deal_id").eq("org_id", orgId).limit(150);
  if (dealId) { deals.eq("id", dealId); calls.eq("deal_id", dealId); tasks.eq("deal_id", dealId); contacts.eq("deal_id", dealId); }
  const [d, c, t, p] = await Promise.all([deals, calls, tasks, contacts]);
  const m = pipelineMetrics(d.data ?? []);
  let budget = dealId ? 60_000 : 30_000;
  const callBlocks = (c.data ?? []).map((x) => {
    let block = `CALL id=${x.id} deal=${x.deal_id ?? "-"} date=${x.call_date} title=${x.title}\n${JSON.stringify({ ...x.summary, fields: undefined, people: x.summary?.people })}`;
    if (dealId && budget > 0) { const tr = x.transcript.slice(0, Math.min(budget, 12_000)); budget -= tr.length; block += `\nTRANSCRIPT EXCERPT:\n${tr}`; }
    return block;
  });
  return [
    `TODAY ${new Date().toISOString().slice(0, 10)}`,
    `METRICS ${JSON.stringify(m)}`,
    ...(d.data ?? []).map((x) => `DEAL id=${x.id} name=${x.name} account=${x.accounts?.name ?? "-"} stage=${x.stage} amount=${x.amount} close=${x.close_date ?? "-"} next_step=${x.next_step || "-"} decision_maker=${x.decision_maker || "-"} budget=${x.budget || "-"} competitor=${x.competitor || "-"}`),
    ...(p.data ?? []).map((x) => `CONTACT deal=${x.deal_id ?? "-"} ${x.name}, ${x.title} ${x.role}`),
    ...(t.data ?? []).map((x) => `OPEN_TASK deal=${x.deal_id ?? "-"} owner=${x.owner} due=${x.due_date ?? "-"} ${x.title}`),
    ...callBlocks,
  ].join("\n").slice(0, 200_000);
}

export async function ask(db: SupabaseClient, orgId: string, question: string, dealId?: string | null) {
  const res = await answerQuestion(question, await buildContext(db, orgId, dealId));
  const ids = res.sources.map((s) => s.replace(/^.*id=/, "")).filter((s) => /^[0-9a-f-]{36}$/.test(s));
  const [c, d] = ids.length ? await Promise.all([
    db.from("calls").select("id,title").eq("org_id", orgId).in("id", ids),
    db.from("deals").select("id,name").eq("org_id", orgId).in("id", ids),
  ]) : [{ data: [] }, { data: [] }];
  return {
    answer: res.answer,
    sources: [...(c.data ?? []).map((x) => ({ label: x.title as string, href: `/app/calls/${x.id}` })), ...(d.data ?? []).map((x) => ({ label: x.name as string, href: `/app/deals/${x.id}` }))],
  };
}

export const DOCS = {
  brief: { cost: "brief", title: "Pre-meeting brief", prompt: "Write a one-page pre-meeting brief with headings: Snapshot, People, What happened so far, Open commitments, Risks, Suggested agenda, Questions to ask." },
  play: { cost: "play", title: "Next best moves", prompt: "Recommend up to five next actions for this deal, ranked, each with the reason and the evidence. Use any saved team plays that fit." },
  coaching: { cost: "coaching", title: "Coaching review", prompt: "Review the seller's performance on this call. Headings: What worked, What to improve (quote the moment), Discovery, Objection handling, Next step secured, One thing to practise, Score out of 10." },
  business_case: { cost: "business_case", title: "Business case", prompt: "Draft a short business case the champion could forward: Current situation, Cost of the problem (only stated figures), Proposed approach, Expected outcomes, Risks, Next steps. Mark missing information in [brackets]." },
} as const;
export type DocKind = keyof typeof DOCS;

export async function makeDoc(context: string, kind: DocKind, instructions = "") {
  return generate([{ text: `${DOCS[kind].prompt}\nPlain text with short headings; no markdown tables.\n${instructions ? `Extra instructions from the user: ${instructions}\n` : ""}\n${context}` }]);
}

export type DealRow = { id: string; name: string; stage: string; amount: number; close_date: string | null; next_step: string; decision_maker: string; budget: string; decision_process: string; competitor: string; account_id: string | null; updated_at: string; accounts: { name: string } | null };

export async function dealsWithRisk(db: SupabaseClient, orgId: string): Promise<(DealRow & { lastCall: string | null; risks: string[] })[]> {
  const [d, c, p, t] = await Promise.all([
    db.from("deals").select("*, accounts(name)").eq("org_id", orgId).order("updated_at", { ascending: false }),
    db.from("calls").select("deal_id,call_date").eq("org_id", orgId),
    db.from("contacts").select("deal_id").eq("org_id", orgId),
    db.from("tasks").select("deal_id,due_date").eq("org_id", orgId).eq("done", false),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  return ((d.data ?? []) as DealRow[]).map((deal) => {
    const lastCall = (c.data ?? []).filter((x) => x.deal_id === deal.id).map((x) => x.call_date).sort().at(-1) ?? null;
    const risks = dealRisks(deal, { lastCall, contacts: (p.data ?? []).filter((x) => x.deal_id === deal.id).length, overdue: (t.data ?? []).filter((x) => x.deal_id === deal.id && x.due_date && x.due_date < today).length });
    return { ...deal, lastCall, risks };
  });
}
