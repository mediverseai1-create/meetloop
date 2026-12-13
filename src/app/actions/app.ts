"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AiError, generate, transcribe } from "@/lib/ai";
import { ask, buildContext, DOCS, emit, makeDoc, processCall, spend, UserError, type DocKind } from "@/lib/core";
import { hashKey } from "@/lib/apikey";
import { cleanTranscript, parseCsv, STAGES } from "@/lib/logic";
import { getSession } from "@/lib/session";

export type State = { error?: string; message?: string; secret?: string } | null;

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const uuid = (f: FormData, k: string) => { const v = str(f, k); return z.string().uuid().safeParse(v).success ? v : null; };
const date = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null);

/** Turns expected errors into form messages; lets redirects through. */
async function run(fn: () => Promise<State | void>): Promise<State> {
  try {
    const out = await fn();
    revalidatePath("/app", "layout");
    return out ?? { message: "Saved." };
  } catch (e) {
    if (e instanceof UserError || e instanceof AiError) return { error: e.message };
    if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e;
    console.error(e);
    return { error: "Something went wrong. Please try again." };
  }
}
const check = ({ error }: { error: { message: string } | null }) => { if (error) { console.error(error.message); throw new UserError("That could not be saved. Check the values and your permissions."); } };

// ---------- calls ----------
export async function createCall(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const title = str(f, "title", 200);
    if (!title) throw new UserError("Give the call a title.");
    let transcript = str(f, "transcript", 200_000);
    const file = f.get("file");
    const hasFile = file instanceof File && file.size > 0;
    let audio: { data: string; mime: string } | null = null;
    if (hasFile) {
      if (file.size > 14 * 1024 * 1024) throw new UserError("Files must be under 14 MB.");
      if (/\.(txt|vtt|srt|md)$/i.test(file.name)) transcript = (await file.text()).slice(0, 200_000);
      else if (/\.(mp3|m4a|wav|ogg|aac|flac|mp4|webm)$/i.test(file.name)) {
        if (s.plan.id === "free") throw new UserError("Audio upload is available on paid plans. Paste or upload a text transcript instead.");
        const ext = file.name.split(".").pop()!.toLowerCase();
        const mime = ({ mp3: "audio/mp3", m4a: "audio/mp4", mp4: "video/mp4", webm: "video/webm", wav: "audio/wav", ogg: "audio/ogg", aac: "audio/aac", flac: "audio/flac" } as Record<string, string>)[ext];
        audio = { data: Buffer.from(await file.arrayBuffer()).toString("base64"), mime };
      } else throw new UserError("Use a .txt, .vtt, .srt or audio file.");
    }
    if (!audio && transcript.length < 40) throw new UserError("Paste at least a few lines of transcript, or attach a file.");
    await spend(s.orgId, "call", s.plan);
    if (audio) transcript = await transcribe(audio.data, audio.mime);
    const { data, error } = await s.db.from("calls").insert({
      org_id: s.orgId, deal_id: uuid(f, "deal_id"), created_by: s.user.id, title, call_date: date(str(f, "call_date")) ?? new Date().toISOString().slice(0, 10), transcript: cleanTranscript(transcript),
    }).select("id").single();
    check({ error });
    await processCall(s.db, s.orgId, data!.id);
    redirect(`/app/calls/${data!.id}`);
  });
}

export async function reprocessCall(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const id = uuid(f, "id")!;
    const { data } = await s.db.from("calls").select("status").eq("id", id).single();
    // Retrying a failed call is free; re-running a finished one counts as a new call.
    if (data?.status === "ready") await spend(s.orgId, "call", s.plan);
    await processCall(s.db, s.orgId, id);
    return { message: "Processed." };
  });
}

export async function decideSuggestion(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const approve = f.get("decision") === "approve";
    const { data: x } = await s.db.from("field_suggestions").select("*").eq("id", uuid(f, "id")!).eq("status", "pending").single();
    if (!x) throw new UserError("Already handled.");
    if (approve) {
      check(await s.db.from("deals").update({ [x.field]: x.field === "amount" ? Number(x.new_value) : x.new_value, updated_at: new Date().toISOString() }).eq("id", x.deal_id));
      await emit(s.orgId, "deal.field_approved", { deal_id: x.deal_id, field: x.field, value: x.new_value, previous: x.old_value });
    }
    check(await s.db.from("field_suggestions").update({ status: approve ? "approved" : "rejected" }).eq("id", x.id));
    return { message: approve ? "Deal updated." : "Rejected." };
  });
}

// ---------- AI documents ----------
export async function createDoc(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const kind = str(f, "kind") as DocKind;
    if (!Object.hasOwn(DOCS, kind)) throw new UserError("Unknown document type.");
    if ((kind === "coaching" || kind === "play") && !s.plan.insights) throw new UserError("Coaching reviews and next-move plans are on Pro.");
    let dealId = uuid(f, "deal_id"), context = "", subject = "";
    const callId = uuid(f, "call_id");
    if (callId) {
      const { data: c } = await s.db.from("calls").select("title,transcript,deal_id").eq("id", callId).single();
      if (!c) throw new UserError("Pick a call.");
      subject = c.title; dealId = c.deal_id; context = `TRANSCRIPT\n${c.transcript.slice(0, 120_000)}`;
    } else {
      if (!dealId) throw new UserError(kind === "coaching" ? "Pick a call." : "Pick a deal.");
      const { data: d } = await s.db.from("deals").select("name").eq("id", dealId).single();
      if (!d) throw new UserError("Deal not found.");
      subject = d.name; context = await buildContext(s.db, s.orgId, dealId);
      if (kind === "play") {
        const { data: plays } = await s.db.from("library_items").select("name,body").eq("kind", "play").limit(20);
        const { data: closed } = await s.db.from("deals").select("id,name,stage").in("stage", ["won", "lost"]).order("updated_at", { ascending: false }).limit(20);
        const { data: past } = closed?.length ? await s.db.from("calls").select("deal_id,summary").in("deal_id", closed.map((x) => x.id)).eq("status", "ready").limit(40) : { data: [] };
        context += `\nCLOSED DEALS FOR COMPARISON (not the current deal)\n${(past ?? []).map((c) => { const x = closed!.find((v) => v.id === c.deal_id)!; return `${x.stage.toUpperCase()} ${x.name}: ${c.summary?.outcome ?? ""} Objections: ${(c.summary?.objections ?? []).join("; ")}`; }).join("\n").slice(0, 20_000)}`;
        context += `\nTEAM PLAYS\n${(plays ?? []).map((p) => `- ${p.name}: ${p.body}`).join("\n")}`;
      }
    }
    await spend(s.orgId, DOCS[kind].cost, s.plan);
    const body = await makeDoc(context, kind, str(f, "instructions", 1000));
    check(await s.db.from("outputs").insert({ org_id: s.orgId, deal_id: dealId, call_id: callId, kind, title: `${DOCS[kind].title}: ${subject}`.slice(0, 250), body }));
    return { message: "Generated. It is listed below." };
  });
}

export async function draftEmail(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const callId = uuid(f, "call_id")!;
    const { data: c } = await s.db.from("calls").select("title,deal_id,transcript,summary").eq("id", callId).single();
    if (!c?.summary) throw new UserError("Process the call first.");
    const templateId = uuid(f, "template_id");
    const { data: t } = templateId ? await s.db.from("library_items").select("body").eq("id", templateId).single() : { data: null };
    const { count } = await s.db.from("outputs").select("id", { count: "exact", head: true }).eq("call_id", callId).eq("kind", "email");
    if (count) await spend(s.orgId, "rewrite", s.plan); // the first draft per call is free
    const body = await generate([{ text:
`Write the follow-up email from the seller to the buyer. Start with "Subject: ". Tone: ${str(f, "tone", 80) || "warm and concise"}.
${s.org.writing_notes ? `Writing style notes: ${s.org.writing_notes}` : ""}
${t ? `Follow this template: ${t.body}` : ""}
Sign off as ${s.member.full_name || "the sender"}.
SUMMARY ${JSON.stringify(c.summary)}
TRANSCRIPT ${c.transcript.slice(0, 60_000)}` }]);
    check(await s.db.from("outputs").insert({ org_id: s.orgId, deal_id: c.deal_id, call_id: callId, kind: "email", title: `Follow-up: ${c.title}`.slice(0, 250), body }));
    return { message: "Draft ready." };
  });
}

export async function askQuestion(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const q = str(f, "question", 1500);
    if (q.length < 3) throw new UserError("Ask a question.");
    await spend(s.orgId, "ask", s.plan);
    const res = await ask(s.db, s.orgId, q, uuid(f, "deal_id"));
    const base = { org_id: s.orgId, user_id: s.user.id };
    check(await s.db.from("chat_messages").insert({ ...base, role: "user", content: q }));
    check(await s.db.from("chat_messages").insert({ ...base, role: "assistant", content: res.answer, sources: res.sources }));
    return { message: "" };
  });
}

export async function clearChat() {
  const s = await getSession();
  await s.db.from("chat_messages").delete().eq("user_id", s.user.id);
  revalidatePath("/app");
}

// ---------- records ----------
export async function saveDeal(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const id = uuid(f, "id");
    const name = str(f, "name", 160);
    if (!name) throw new UserError("Name the deal.");
    const stage = str(f, "stage");
    const amount = Number(str(f, "amount") || 0);
    if (!Number.isFinite(amount) || amount < 0 || amount >= 1e11) throw new UserError("Enter a valid amount.");
    const row: Record<string, unknown> = { name, amount, stage: (STAGES as readonly string[]).includes(stage) ? stage : "discovery", close_date: date(str(f, "close_date")), account_id: uuid(f, "account_id"), updated_at: new Date().toISOString() };
    if (f.has("owner_id")) row.owner_id = uuid(f, "owner_id");
    for (const k of ["next_step", "decision_maker", "budget", "decision_process", "competitor"]) if (f.has(k)) row[k] = str(f, k);
    if (id) check(await s.db.from("deals").update(row).eq("id", id));
    else {
      const { data, error } = await s.db.from("deals").insert({ ...row, org_id: s.orgId }).select("id").single();
      check({ error });
      redirect(`/app/deals/${data!.id}`);
    }
  });
}

const TABLES = ["deals", "calls", "contacts", "accounts", "tasks", "outputs", "library_items", "snippets", "webhooks", "booking_pages", "routing_forms", "scorecards", "trackers"] as const;
export async function remove(f: FormData) {
  const s = await getSession();
  const table = str(f, "table") as (typeof TABLES)[number];
  const id = uuid(f, "id");
  if (!id || !TABLES.includes(table)) return;
  await s.db.from(table).delete().eq("id", id); // RLS limits this to the workspace and role
  revalidatePath("/app", "layout");
  const back = str(f, "back");
  if (back.startsWith("/app")) redirect(back);
}

export async function addRecord(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const table = str(f, "table"), name = str(f, "name", 160), base = { org_id: s.orgId };
    if (table === "accounts") {
      if (!name) throw new UserError("Name the account.");
      check(await s.db.from("accounts").insert({ ...base, name, domain: str(f, "domain"), notes: str(f, "notes", 2000) }));
    } else if (table === "contacts") {
      if (!name) throw new UserError("Name the contact.");
      check(await s.db.from("contacts").insert({ ...base, name, email: str(f, "email"), title: str(f, "title"), role: str(f, "role"), deal_id: uuid(f, "deal_id"), account_id: uuid(f, "account_id") }));
    } else if (table === "tasks") {
      const title = str(f, "title", 300);
      if (!title) throw new UserError("Describe the task.");
      check(await s.db.from("tasks").insert({ ...base, title, owner: f.get("owner") === "buyer" ? "buyer" : "us", due_date: date(str(f, "due_date")), deal_id: uuid(f, "deal_id") }));
    } else if (table === "library_items") {
      const kind = str(f, "kind"), body = str(f, "body", 4000);
      if (!name || !body || !["email_template", "summary_template", "play", "prompt", "battlecard", "agent"].includes(kind)) throw new UserError("Add a name and text.");
      if (kind.endsWith("template") && s.plan.id === "free") throw new UserError("Custom templates are on paid plans.");
      if (["play", "battlecard", "agent"].includes(kind) && !s.plan.insights) throw new UserError("That is a Pro feature.");
      check(await s.db.from("library_items").insert({ ...base, kind, name, body }));
    } else if (table === "snippets") {
      const quote = str(f, "quote", 3000);
      if (!quote) throw new UserError("Paste the passage to save.");
      check(await s.db.from("snippets").insert({ ...base, call_id: uuid(f, "call_id"), quote, note: str(f, "note", 500), collection: str(f, "collection", 80) || "General" }));
    } else throw new UserError("Unknown record.");
    return { message: "Added." };
  });
}

export async function toggleTask(f: FormData) {
  const s = await getSession();
  await s.db.from("tasks").update({ done: f.get("done") !== "true" }).eq("id", uuid(f, "id")!);
  revalidatePath("/app", "layout");
}

export async function importCsv(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    const file = f.get("file");
    if (!(file instanceof File) || !file.size) throw new UserError("Choose a CSV file.");
    if (file.size > 1024 * 1024) throw new UserError("CSV must be under 1 MB.");
    const rows = parseCsv(await file.text()).filter((r) => r.name).slice(0, 1000);
    if (!rows.length) throw new UserError("No rows with a 'name' column found.");
    if (f.get("table") === "contacts") {
      check(await s.db.from("contacts").insert(rows.map((r) => ({ org_id: s.orgId, name: r.name.slice(0, 160), email: r.email ?? "", title: r.title ?? "", role: r.role ?? "" }))));
    } else {
      const { data: existing } = await s.db.from("accounts").select("id,name");
      const ids = new Map((existing ?? []).map((a) => [a.name.toLowerCase(), a.id as string]));
      const missing = [...new Map(rows.filter((r) => r.account && !ids.has(r.account.toLowerCase())).map((r) => [r.account.toLowerCase(), r.account.slice(0, 160)])).values()];
      if (missing.length) {
        const { data, error } = await s.db.from("accounts").insert(missing.map((name) => ({ org_id: s.orgId, name }))).select("id,name");
        check({ error });
        data!.forEach((a) => ids.set(a.name.toLowerCase(), a.id));
      }
      check(await s.db.from("deals").insert(rows.map((r) => ({
        org_id: s.orgId, name: r.name.slice(0, 160), account_id: ids.get((r.account ?? "").toLowerCase()) ?? null,
        stage: (STAGES as readonly string[]).includes(r.stage?.toLowerCase()) ? r.stage.toLowerCase() : "discovery",
        amount: Math.max(0, Number(String(r.amount ?? "").replace(/[^\d.]/g, "")) || 0), close_date: date(r.close_date ?? ""), next_step: r.next_step ?? "",
      }))));
    }
    return { message: `Imported ${rows.length} rows.` };
  });
}

export async function markNotificationsRead() {
  const s = await getSession();
  await s.db.from("notifications").update({ read: true }).eq("read", false);
  revalidatePath("/app", "layout");
}

// ---------- integrations and settings ----------
const needAdmin = (ok: boolean) => { if (!ok) throw new UserError("Only workspace admins can do that."); };

export async function createApiKey(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needAdmin(s.isAdmin);
    if (!s.plan.api) throw new UserError("API keys are on Pro.");
    const key = `ac_${randomBytes(24).toString("base64url")}`;
    check(await s.db.from("api_keys").insert({ org_id: s.orgId, name: str(f, "name", 80) || "Key", prefix: key.slice(0, 8), key_hash: hashKey(key) }));
    return { message: "Copy this key now. It is not shown again.", secret: key };
  });
}
export async function revokeKey(f: FormData) {
  const s = await getSession();
  await s.db.from("api_keys").update({ revoked: true }).eq("id", uuid(f, "id")!);
  revalidatePath("/app/integrations");
}
export async function addWebhook(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needAdmin(s.isAdmin);
    if (!s.plan.api) throw new UserError("Webhooks are on Pro.");
    const url = str(f, "url", 500);
    let host = "";
    try { const u = new URL(url); if (u.protocol === "https:") host = u.hostname; } catch { /* invalid */ }
    // Public hostnames only, so the server cannot be pointed at internal addresses by literal IP or local name.
    if (!host || !host.includes(".") || /^[\d.]+$|^\[|localhost$|\.local$|\.internal$/i.test(host)) throw new UserError("Enter a public https:// URL.");
    check(await s.db.from("webhooks").insert({ org_id: s.orgId, url }));
  });
}
export async function saveSlack(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needAdmin(s.isAdmin);
    if (s.plan.id === "free") throw new UserError("Slack delivery is on paid plans.");
    const url = str(f, "url", 500);
    if (url && !url.startsWith("https://hooks.slack.com/")) throw new UserError("Use a Slack incoming webhook URL.");
    check(await s.db.from("organizations").update({ slack_webhook_url: url || null }).eq("id", s.orgId));
  });
}
export async function saveSettings(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needAdmin(s.isAdmin);
    const currency = str(f, "currency", 3).toUpperCase();
    check(await s.db.from("organizations").update({ name: str(f, "name", 120) || "My workspace", writing_notes: str(f, "writing_notes", 2000), summary_focus: str(f, "summary_focus", 2000), currency: ["USD", "EUR", "GBP", "CAD", "AUD", "NGN", "INR"].includes(currency) ? currency : "USD" }).eq("id", s.orgId));
  });
}
export async function invite(_: State, f: FormData): Promise<State> {
  return run(async () => {
    const s = await getSession();
    needAdmin(s.isAdmin);
    const email = z.string().email().safeParse(str(f, "email", 200).toLowerCase());
    if (!email.success) throw new UserError("Enter a valid email.");
    const [m, i] = await Promise.all([s.db.from("memberships").select("user_id", { count: "exact", head: true }), s.db.from("invites").select("id", { count: "exact", head: true })]);
    if ((m.count ?? 0) + (i.count ?? 0) >= s.plan.seats) throw new UserError(`The ${s.plan.name} plan allows ${s.plan.seats} user(s).`);
    check(await s.db.from("invites").insert({ org_id: s.orgId, email: email.data, role: f.get("role") === "admin" ? "admin" : "member" }));
    return { message: "Invite saved. Ask them to create an account with that email; we do not send the email for you." };
  });
}
export async function removeMember(f: FormData) {
  const s = await getSession();
  if (f.get("invite")) await s.db.from("invites").delete().eq("id", uuid(f, "invite")!);
  else await s.db.from("memberships").delete().eq("user_id", uuid(f, "user_id")!);
  revalidatePath("/app/settings");
}
