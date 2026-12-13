"use server";
import { revalidatePath } from "next/cache";
import { check, lines, run, str, uuid, type State } from "@/lib/action";
import { generate, scoreCall } from "@/lib/ai";
import { buildContext, spend, UserError } from "@/lib/core";
import { scoreTotal, validZone } from "@/lib/logic";
import { getSession } from "@/lib/session";

const needPro = (ok: boolean) => { if (!ok) throw new UserError("This is a Pro feature. Upgrade in Billing."); };
const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const suffix = () => Math.random().toString(36).slice(2, 7);

export async function createBookingPage(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const name = str(f, "name", 120);
    if (!name) throw new UserError("Name the booking page.");
    const { count } = await s.db.from("booking_pages").select("id", { count: "exact", head: true });
    if ((count ?? 0) >= s.plan.bookingPages) throw new UserError(`The ${s.plan.name} plan allows ${s.plan.bookingPages} booking page(s).`);
    const days = f.getAll("days").map(Number).filter((d) => d >= 0 && d <= 6);
    const minutes = (k: string) => { const [h, m] = str(f, k).split(":").map(Number); return h * 60 + m; };
    const start = minutes("start"), end = minutes("end"), duration = Number(str(f, "duration"));
    if (!days.length) throw new UserError("Pick at least one day.");
    if (!(end - start >= duration && duration >= 10 && duration <= 240)) throw new UserError("The hours must be long enough for one meeting.");
    const timezone = str(f, "timezone", 60) || "UTC";
    if (!validZone(timezone)) throw new UserError("Use a time zone such as Africa/Lagos or Europe/London.");
    const { data: members } = await s.db.from("memberships").select("user_id");
    const hosts = f.getAll("hosts").map(String).filter((h) => (members ?? []).some((m) => m.user_id === h));
    if (hosts.length > 1 && s.plan.id === "free" && !s.plan.insights) throw new UserError("Round-robin is on paid plans.");
    check(await s.db.from("booking_pages").insert({ org_id: s.orgId, name, slug: `${slugify(name) || "meet"}-${suffix()}`, description: str(f, "description", 500), duration, days, start_minute: start, end_minute: end, timezone, host_ids: hosts.length ? hosts : [s.user.id] }));
    return { message: "Booking page published." };
  });
}
export async function cancelBooking(f: FormData) {
  const s = await getSession();
  await s.db.from("bookings").update({ status: "canceled" }).eq("id", uuid(f, "id")!);
  revalidatePath("/app/scheduler");
}

export async function createRoutingForm(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const name = str(f, "name", 120), questions = lines(f, "questions", 6);
    if (!name || !questions.length) throw new UserError("Add a name and at least one question.");
    check(await s.db.from("routing_forms").insert({ org_id: s.orgId, name, slug: `${slugify(name) || "form"}-${suffix()}`, questions, fallback_page_id: uuid(f, "fallback") }));
    return { message: "Form created. Add rules below." };
  });
}
export async function addRule(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const { data: form } = await s.db.from("routing_forms").select("id,rules,questions").eq("id", uuid(f, "form_id")!).single();
    const { data: page } = await s.db.from("booking_pages").select("slug").eq("id", uuid(f, "page_id")!).single();
    const field = str(f, "field", 120), op = str(f, "op"), value = str(f, "value", 120);
    if (!form || !page || !value || !(form.questions as string[]).includes(field) || !["equals", "contains", "greater"].includes(op)) throw new UserError("Complete every part of the rule.");
    if ((form.rules as unknown[]).length >= 20) throw new UserError("A form can have 20 rules.");
    check(await s.db.from("routing_forms").update({ rules: [...(form.rules as unknown[]), { field, op, value, page: page.slug }] }).eq("id", form.id));
    return { message: "Rule added." };
  });
}
export async function clearRules(f: FormData) {
  const s = await getSession();
  await s.db.from("routing_forms").update({ rules: [] }).eq("id", uuid(f, "id")!);
  revalidatePath("/app/router");
}

export async function createScorecard(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const name = str(f, "name", 120), criteria = str(f, "criteria", 3000).split(/\r?\n/).map((x) => x.trim().slice(0, 200)).filter(Boolean).slice(0, 12);
    if (!name || !criteria.length) throw new UserError("Add a name and one criterion per line.");
    check(await s.db.from("scorecards").insert({ org_id: s.orgId, name, criteria }));
  });
}
export async function runScore(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const [{ data: card }, { data: call }] = await Promise.all([
      s.db.from("scorecards").select("*").eq("id", uuid(f, "scorecard_id")!).single(),
      s.db.from("calls").select("id,transcript").eq("id", uuid(f, "call_id")!).single(),
    ]);
    if (!card || !call) throw new UserError("Pick a scorecard and a call.");
    await spend(s.orgId, "score", s.plan);
    const items = await scoreCall(call.transcript.slice(0, 100_000), card.criteria);
    check(await s.db.from("call_scores").insert({ org_id: s.orgId, call_id: call.id, scorecard_id: card.id, items, total: scoreTotal(items.map((i) => i.score)) }));
    return { message: "Scored. The result is below." };
  });
}
export async function createTracker(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const name = str(f, "name", 80), phrases = lines(f, "phrases", 20);
    if (!name || !phrases.length) throw new UserError("Add a name and at least one phrase.");
    check(await s.db.from("trackers").insert({ org_id: s.orgId, name, phrases }));
  });
}

export async function liveAnswer(_: State & { answer?: string }, f: FormData): Promise<State & { answer?: string }> {
  let answer = "";
  const out = await run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const q = str(f, "question", 800);
    if (q.length < 3) throw new UserError("Type what you heard.");
    const { data: cards } = await s.db.from("library_items").select("name,body").eq("kind", "battlecard").limit(40);
    const dealId = uuid(f, "deal_id");
    await spend(s.orgId, "guidance", s.plan);
    answer = await generate([{ text:
`A seller is on a call and the buyer just said the line below. Give a short reply they can say aloud (at most 70 words), then one question to ask back. Use only the battlecards and deal records. If they do not cover it, say so and suggest an honest way to follow up.

BATTLECARDS
${(cards ?? []).map((c) => `- ${c.name}: ${c.body}`).join("\n") || "none"}
${dealId ? await buildContext(s.db, s.orgId, dealId) : ""}

BUYER SAID: ${q}` }]);
    return { message: "" };
  });
  return { ...out, answer };
}

export async function runAgent(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    const { data: agent } = await s.db.from("library_items").select("name,body").eq("id", uuid(f, "agent_id")!).eq("kind", "agent").single();
    if (!agent) throw new UserError("Pick an agent.");
    const dealId = uuid(f, "deal_id");
    const context = await buildContext(s.db, s.orgId, dealId);
    await spend(s.orgId, "agent", s.plan);
    const body = await generate([{ text: `Carry out this team instruction using only the records that follow. Plain text, short headings.\nINSTRUCTION: ${agent.body}\n\n${context}` }]);
    check(await s.db.from("outputs").insert({ org_id: s.orgId, deal_id: dealId, kind: "agent", title: `${agent.name} · ${new Date().toISOString().slice(0, 10)}`.slice(0, 250), body }));
    return { message: "Done. The result is below." };
  });
}

export async function saveQuota(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needPro(s.plan.insights);
    if (!s.isAdmin) throw new UserError("Only workspace admins can set quotas.");
    const amount = Number(str(f, "amount"));
    if (!Number.isFinite(amount) || amount < 0 || amount >= 1e11) throw new UserError("Enter a valid amount.");
    check(await s.db.from("quotas").upsert({ org_id: s.orgId, user_id: uuid(f, "user_id"), amount }));
  });
}
