// Pure, deterministic business logic. No model output is ever used for arithmetic here.
import { createHmac, timingSafeEqual } from "node:crypto";

export const STAGES = ["discovery", "evaluation", "proposal", "negotiation", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_WEIGHT: Record<Stage, number> = { discovery: 0.1, evaluation: 0.3, proposal: 0.55, negotiation: 0.75, won: 1, lost: 0 };

type DealLike = { stage: string; amount: number | string; close_date?: string | null; next_step?: string; decision_maker?: string };

export function pipelineMetrics(deals: DealLike[]) {
  const sum = (l: DealLike[]) => l.reduce((t, d) => t + Math.round(Number(d.amount) * 100), 0) / 100;
  const open = deals.filter((d) => d.stage !== "won" && d.stage !== "lost");
  const won = deals.filter((d) => d.stage === "won");
  const lost = deals.filter((d) => d.stage === "lost");
  const closed = won.length + lost.length;
  return {
    openValue: sum(open), openCount: open.length, wonValue: sum(won), wonCount: won.length, lostCount: lost.length,
    weightedValue: Math.round(open.reduce((t, d) => t + Number(d.amount) * STAGE_WEIGHT[d.stage as Stage] * 100, 0)) / 100,
    winRate: closed ? Math.round((won.length / closed) * 100) : null,
    byStage: STAGES.map((s) => { const l = deals.filter((d) => d.stage === s); return { stage: s, count: l.length, value: sum(l) }; }),
  };
}

export function dealRisks(deal: DealLike, info: { lastCall?: string | null; contacts: number; overdue: number }, today = new Date()) {
  if (deal.stage === "won" || deal.stage === "lost") return [];
  const day = today.toISOString().slice(0, 10);
  const risks: string[] = [];
  const since = info.lastCall ? Math.floor((Date.parse(day) - Date.parse(info.lastCall)) / 86400000) : null;
  if (since === null) risks.push("No call recorded yet");
  else if (since >= 14) risks.push(`No call for ${since} days`);
  if (info.contacts < 2) risks.push("Single-threaded");
  if (!deal.next_step) risks.push("No next step");
  if (!deal.decision_maker) risks.push("Decision maker unknown");
  if (deal.close_date && deal.close_date < day) risks.push("Close date has passed");
  if (info.overdue) risks.push(`${info.overdue} overdue task${info.overdue > 1 ? "s" : ""}`);
  return risks;
}

/** Turns .vtt/.srt captions into plain "Speaker: text" lines. */
export function cleanTranscript(raw: string) {
  return raw.replace(/\r/g, "").split("\n")
    .filter((l) => !/^\s*(WEBVTT|NOTE\b|\d+\s*$)/.test(l) && !l.includes("-->"))
    .map((l) => l.replace(/<v ([^>]+)>/g, "$1: ").replace(/<[^>]+>/g, "").trim())
    .filter(Boolean).join("\n");
}

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const s = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  if (!head) return [];
  const keys = head.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

export function toCsv(rows: Record<string, unknown>[], cols: string[]) {
  const esc = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

/** Verifies a Stripe-Signature header without the SDK. */
export function verifyStripe(payload: string, header: string, secret: string, nowSec = Math.floor(Date.now() / 1000)) {
  const parts = header.split(",").map((p) => p.split("=") as [string, string]);
  const t = Number(parts.find(([k]) => k === "t")?.[1]);
  if (!t || Math.abs(nowSec - t) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex"));
  return parts.some(([k, v]) => k === "v1" && v?.length === expected.length && timingSafeEqual(Buffer.from(v), expected));
}

/** Maps a paid amount in cents to a plan. Unknown amounts grant nothing. */
export const planForAmount = (cents: number) => ({ 4700: "starter", 5700: "pro" } as const)[cents as 4700 | 5700] ?? null;

// ---------- scheduling ----------
/** Offset in ms between a time zone and UTC at a given instant. */
function zoneOffset(at: number, timeZone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(at / 1000) * 1000;
}
export function zonedToUtc(y: number, m: number, d: number, minutes: number, timeZone: string) {
  const wall = Date.UTC(y, m, d, 0, minutes);
  const first = wall - zoneOffset(wall, timeZone);
  return new Date(wall - zoneOffset(first, timeZone));
}
export function validZone(z: string) { try { new Intl.DateTimeFormat("en-US", { timeZone: z }); return true; } catch { return false; } }

export type SlotRules = { duration: number; days: number[]; start_minute: number; end_minute: number; timezone: string; host_ids: string[] };
export type Busy = { host_id: string; starts_at: string; ends_at: string };

/** Open start times (ISO, UTC) for the next `horizon` days where at least one host is free. */
export function openSlots(r: SlotRules, busy: Busy[], now = new Date(), horizon = 14) {
  const out: string[] = [];
  const today = new Date(now.getTime() + zoneOffset(now.getTime(), r.timezone));
  for (let i = 0; i < horizon; i++) {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    if (!r.days.includes(day.getUTCDay())) continue;
    for (let m = r.start_minute; m + r.duration <= r.end_minute; m += r.duration) {
      const s = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), m, r.timezone).getTime();
      const e = s + r.duration * 60000;
      if (s <= now.getTime() + 3600000) continue; // at least an hour of notice
      if (r.host_ids.some((h) => !busy.some((b) => b.host_id === h && Date.parse(b.starts_at) < e && Date.parse(b.ends_at) > s))) out.push(new Date(s).toISOString());
    }
  }
  return out;
}

export function icsFile(b: { id: string; title: string; starts_at: string; ends_at: string }) {
  const t = (s: string) => new Date(s).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const text = (s: string) => s.replace(/[\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MeetLoop//Scheduler//EN", "BEGIN:VEVENT", "UID:" + b.id + "@meetloop", "DTSTAMP:" + t(new Date().toISOString()), "DTSTART:" + t(b.starts_at), "DTEND:" + t(b.ends_at), "SUMMARY:" + text(b.title),
    "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", "DESCRIPTION:Reminder", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}

// ---------- lead routing ----------
export type Rule = { field: string; op: "equals" | "contains" | "greater"; value: string; page: string };
/** First matching rule wins. */
export function matchRoute(rules: Rule[], answers: Record<string, string>, fallback: string | null) {
  for (const r of rules) {
    const a = (answers[r.field] ?? "").trim().toLowerCase(), v = r.value.trim().toLowerCase();
    if (!v || !a) continue;
    if (r.op === "equals" ? a === v : r.op === "contains" ? a.includes(v) : Number(a.replace(/[^\d.]/g, "")) > Number(v)) return r.page;
  }
  return fallback;
}

// ---------- conversation intelligence ----------
export function talkStats(transcript: string) {
  const by = new Map<string, { words: number; turns: number; questions: number; longest: number }>();
  for (const line of transcript.split("\n")) {
    const m = line.match(/^\s*([^:\n]{1,40}):\s*(.+)$/);
    if (!m) continue;
    const s = by.get(m[1].trim()) ?? { words: 0, turns: 0, questions: 0, longest: 0 };
    const words = m[2].split(/\s+/).filter(Boolean).length;
    s.words += words; s.turns++; s.questions += (m[2].match(/\?/g) ?? []).length; s.longest = Math.max(s.longest, words);
    by.set(m[1].trim(), s);
  }
  const total = [...by.values()].reduce((t, s) => t + s.words, 0);
  return [...by].map(([speaker, s]) => ({ speaker, ...s, share: total ? Math.round((s.words / total) * 100) : 0 })).sort((a, b) => b.words - a.words);
}
export function countPhrases(text: string, phrases: string[]) {
  const hay = text.toLowerCase();
  return phrases.reduce((t, p) => {
    const needle = p.trim().toLowerCase();
    if (!needle) return t;
    const re = new RegExp("(?<![\\p{L}\\p{N}])" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}])", "gu");
    return t + (hay.match(re)?.length ?? 0);
  }, 0);
}
export const scoreTotal = (scores: number[]) => (scores.length ? Math.round((scores.reduce((t, x) => t + Math.min(5, Math.max(0, Math.round(x))), 0) / (scores.length * 5)) * 100) : 0);

// ---------- revenue intelligence ----------
/** Commit = won + negotiation with a next step. Best case = won + all open. Grouped by close month. */
export function forecast(deals: (DealLike & { close_date?: string | null })[]) {
  const months = new Map<string, { month: string; won: number; commit: number; best: number; weighted: number; count: number }>();
  for (const d of deals) {
    if (d.stage === "lost") continue;
    const key = d.close_date ? d.close_date.slice(0, 7) : "No date";
    const m = months.get(key) ?? { month: key, won: 0, commit: 0, best: 0, weighted: 0, count: 0 };
    const cents = Math.round(Number(d.amount) * 100);
    m.count++; m.best += cents; m.weighted += Math.round(cents * STAGE_WEIGHT[d.stage as Stage]);
    if (d.stage === "won") { m.won += cents; m.commit += cents; }
    else if (d.stage === "negotiation" && d.next_step) m.commit += cents;
    months.set(key, m);
  }
  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month)).map((m) => ({ ...m, won: m.won / 100, commit: m.commit / 100, best: m.best / 100, weighted: m.weighted / 100 }));
}
/** Transparent account risk score from 0 to 100, with the reasons behind it. */
export function churnRisk(x: { lastCall: string | null; overdue: number; objections: number }, today = new Date()) {
  const reasons: string[] = [];
  let score = 0;
  if (!x.lastCall) { score += 30; reasons.push("No conversation recorded"); }
  else {
    const days = Math.floor((Date.parse(today.toISOString().slice(0, 10)) - Date.parse(x.lastCall)) / 86400000);
    if (days >= 30) { score += Math.min(50, 30 + Math.floor((days - 30) / 3)); reasons.push("Silent for " + days + " days"); }
  }
  if (x.overdue) { score += Math.min(30, x.overdue * 10); reasons.push(x.overdue + " overdue task" + (x.overdue > 1 ? "s" : "")); }
  if (x.objections) { score += Math.min(30, x.objections * 8); reasons.push(x.objections + " concern" + (x.objections > 1 ? "s" : "") + " in recent calls"); }
  score = Math.min(100, score);
  return { score, level: score >= 60 ? "High" : score >= 30 ? "Medium" : "Low", reasons };
}
