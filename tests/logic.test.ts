import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { cleanTranscript, dealRisks, parseCsv, pipelineMetrics, planForAmount, toCsv, verifyStripe } from "../src/lib/logic";

test("pipeline totals are exact", () => {
  const m = pipelineMetrics([{ stage: "discovery", amount: "0.10" }, { stage: "discovery", amount: 0.2 }, { stage: "won", amount: 100 }, { stage: "lost", amount: 50 }]);
  assert.equal(m.openValue, 0.3);
  assert.equal(m.weightedValue, 0.03);
  assert.equal(m.winRate, 50);
  assert.equal(pipelineMetrics([]).winRate, null);
});
test("risk rules", () => {
  const r = dealRisks({ stage: "proposal", amount: 1, close_date: "2026-01-01", next_step: "" }, { lastCall: "2026-01-01", contacts: 1, overdue: 2 }, new Date("2026-02-01"));
  assert.deepEqual(r, ["No call for 31 days", "Single-threaded", "No next step", "Decision maker unknown", "Close date has passed", "2 overdue tasks"]);
  assert.deepEqual(dealRisks({ stage: "won", amount: 1 }, { contacts: 0, overdue: 0 }), []);
});
test("captions become speaker lines", () => {
  assert.equal(cleanTranscript("WEBVTT\n\n1\n00:00:01.000 --> 00:00:02.000\n<v Dana>Hello</v>\n"), "Dana: Hello");
});
test("csv round trip and formula guard", () => {
  assert.deepEqual(parseCsv('Name,Close Date\n"Acme, Inc",2026-01-02\n'), [{ name: "Acme, Inc", close_date: "2026-01-02" }]);
  assert.equal(toCsv([{ a: "=1+1", b: 'x"y' }], ["a", "b"]), "a,b\n'=1+1,\"x\"\"y\"");
});
test("stripe signature and plan mapping", () => {
  const body = '{"id":"evt_1"}', secret = "whsec_test", t = 1000;
  const v1 = createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");
  assert.equal(verifyStripe(body, `t=${t},v1=${v1}`, secret, t), true);
  assert.equal(verifyStripe(body + " ", `t=${t},v1=${v1}`, secret, t), false);
  assert.equal(verifyStripe(body, `t=${t},v1=${v1}`, secret, t + 1000), false, "replay");
  assert.equal(planForAmount(5700), "pro");
  assert.equal(planForAmount(100), null);
});

import { churnRisk, countPhrases, forecast, matchRoute, openSlots, scoreTotal, talkStats, zonedToUtc } from "../src/lib/logic";

test("slots respect zone, days and busy hosts", () => {
  assert.equal(zonedToUtc(2026, 0, 5, 540, "Africa/Lagos").toISOString(), "2026-01-05T08:00:00.000Z");
  assert.equal(zonedToUtc(2026, 6, 6, 540, "America/New_York").toISOString(), "2026-07-06T13:00:00.000Z");
  const rules = { duration: 30, days: [1], start_minute: 540, end_minute: 600, timezone: "UTC", host_ids: ["a"] };
  const busy = [{ host_id: "a", starts_at: "2026-01-05T09:00:00Z", ends_at: "2026-01-05T09:30:00Z" }];
  assert.deepEqual(openSlots(rules, busy, new Date("2026-01-04T00:00:00Z"), 3), ["2026-01-05T09:30:00.000Z"]);
  assert.equal(openSlots({ ...rules, host_ids: ["a", "b"] }, busy, new Date("2026-01-04T00:00:00Z"), 3).length, 2);
});

test("routing, talk, trackers, scores, forecast and churn", () => {
  const rules = [{ field: "size", op: "greater" as const, value: "200", page: "ent" }, { field: "region", op: "contains" as const, value: "europe", page: "eu" }];
  assert.equal(matchRoute(rules, { size: "500", region: "x" }, "f"), "ent");
  assert.equal(matchRoute(rules, { size: "5", region: "Western Europe" }, "f"), "eu");
  assert.equal(matchRoute(rules, {}, "f"), "f");
  const t = talkStats("You: what is the problem?\nPriya: it is slow and costly for us");
  assert.equal(t[0].speaker, "Priya");
  assert.equal(t[0].share + t[1].share, 100);
  assert.equal(countPhrases("Price, pricing and the price.", ["price"]), 2);
  assert.equal(scoreTotal([5, 0, 9]), 67);
  const f = forecast([{ stage: "won", amount: "10.10", close_date: "2026-01-02" }, { stage: "negotiation", amount: 100, next_step: "sign", close_date: "2026-01-09" }, { stage: "discovery", amount: 50, close_date: "2026-01-09" }]);
  assert.deepEqual([f[0].won, f[0].commit, f[0].best], [10.1, 110.1, 160.1]);
  assert.equal(churnRisk({ lastCall: null, overdue: 2, objections: 2 }).level, "High");
});
