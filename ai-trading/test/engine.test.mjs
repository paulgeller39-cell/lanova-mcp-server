import { test } from "node:test";
import assert from "node:assert/strict";
import { explainVerdict, probability, buildTradeSetup, researchPlan, decisionCard } from "../src/engine.mjs";

test("VETOED explains why and blocks the trade setup", () => {
  const card = decisionCard({
    check: { verdict: "VETOED", scanned_at: "2026-12-31T06:55:32Z", freshness: "LIVE",
      checks: [{ name: "mint_authority", status: "FAIL", evidence: "mint authority still live" },
               { name: "liquidity", status: "PASS", evidence: "liquidity $80,000" }] },
    trade: { chain: "solana", toSymbol: "XYZ", toAddress: "abc", amountUsd: 100 } });
  assert.match(card.explanation.whyVetoed[0], /mint authority/);
  assert.equal(card.tradeSetup.status, "BLOCKED_VETOED");
});

test("PASS explains why it passed, still not a buy signal", () => {
  const e = explainVerdict({ verdict: "PASS", checks: [
    { name: "honeypot", status: "PASS", evidence: "sellable in simulation" },
    { name: "top10_holders", status: "PASS", evidence: "top10 = 12%" }] });
  assert.equal(e.whyPassed.length, 2);
  assert.match(e.headline, /not a buy signal/);
});

test("NO VERDICT is missing data and blocks signing setup", () => {
  const s = buildTradeSetup({ verdict: "NO VERDICT YET", amountUsd: 50, toAddress: "abc" });
  assert.equal(s.status, "BLOCKED_NO_VERDICT");
  const ok = buildTradeSetup({ verdict: "PASS", amountUsd: 50, toAddress: "abc" });
  assert.equal(ok.status, "READY_TO_QUOTE");
  assert.equal(ok.fee.totalPct, 0.5);
});

test("probability withheld until cohort clears the gate, then interval shown", () => {
  assert.equal(probability({ cohort: { n: 0, wins: 0 } }).published, false);
  assert.equal(probability({ cohort: { n: 40, wins: 30 } }).published, false);
  const p = probability({ cohort: { n: 400, wins: 180 } });
  assert.equal(p.published, true);
  assert.ok(p.interval.low < p.probability && p.probability < p.interval.high);
});

test("research planner pulls the right tools", () => {
  const plan = researchPlan("Should I buy this coin, is it vetoed, what's RSI and funding?");
  for (const t of ["check_token", "analyzer_indicators", "derivatives"]) assert.ok(plan.tools.includes(t), t);
});

test("LI.FI fee split is 0.25 + 0.25 = 0.50 total", () => {
  const s = buildTradeSetup({ chain: "base", verdict: "PASS", amountUsd: 200, toAddress: "0xabc" });
  assert.equal(s.route, "lifi"); assert.equal(s.fee.feeUsd, 1);
  assert.equal(s.fee.lanovaPct + s.fee.routerPct, 0.5);
});

import { SURFACES, expertRoute, EXPERT_SYSTEM_PROMPT } from "../src/lanova-knowledge.mjs";
test("Lanova Expert knows every Lanova surface", () => {
  assert.ok(SURFACES.length >= 30);
  for (const id of ["scanner","analyzer","trade","bots","stories","learn","safety","developers","pricing","derivatives","fear-greed"])
    assert.ok(SURFACES.some(s=>s.id===id), id);
  assert.ok(expertRoute("why was this vetoed, funding rates?").length >= 2);
  assert.match(EXPERT_SYSTEM_PROMPT, /EVERYTHING Lanova/);
  assert.match(EXPERT_SYSTEM_PROMPT, /never Lenovo|PASS is not a buy signal/);
});
