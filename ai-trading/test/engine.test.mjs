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

import { coinDossier, resolveCoinQuery } from "../src/coin-dossier.mjs";
test("any-coin dossier: every section present, missing = NOT CHECKED", () => {
  const d = coinDossier({ check: { symbol: "XYZ", name: "XYZ Coin", chain: "solana", address: "abc",
    verdict: "VETOED", checks: [{ name: "liquidity_lock", status: "FAIL", evidence: "LP not locked" }] } });
  assert.equal(d.coin.symbol, "XYZ");
  assert.match(d.verdict.whyVetoed[0], /LP not locked/);
  assert.equal(d.market.status, "NOT_CHECKED");
  assert.equal(d.indicators.status, "NOT_CHECKED");
  assert.equal(d.probability.published, false);
  assert.ok(d.whatWouldChangeIt.length);
});
test("coin query resolver: contract vs ticker, never guesses", () => {
  assert.equal(resolveCoinQuery("0x" + "a".repeat(40)).kind, "contract");
  assert.equal(resolveCoinQuery("tell me about SOL").kind, "ticker_or_name");
});

import { dayTradingBoard, scoreEstablished, newsPlan } from "../src/day-trading.mjs";
const est = (over={}) => ({ id:"solana", name:"Solana", symbol:"SOL", rank:6, price:100, chg24:3,
  volume_24h:2e9, data_status:"indicators",
  indicators:{ rsi14:55, macd_hist_pct:0.4, vs_ema20_pct:2, vs_ema50_pct:5, vol_ratio:1.8, atr_pct:4 }, ...over });
test("day-trading candidate explains why, with risks + invalidation", () => {
  const c = scoreEstablished(est());
  assert.ok(c.score >= 70); assert.ok(c.why.length >= 4); assert.match(c.scoreLabel, /NOT a probability/);
  assert.ok(c.invalidation);
});
test("stale established data = NO PICK, watchlist labelled snapshot", () => {
  const b = dayTradingBoard({ coins:[est()], generatedAt:"2026-12-30T11:52:00Z", now:new Date("2026-12-31T07:05:00Z") });
  assert.equal(b.status, "NO_PICK_STALE_DATA"); assert.match(b.headline, /NO PICK/);
});
test("news plan cites dated Lanova stories only", () => {
  assert.ok(newsPlan("any ETF news?").rules.some(r=>/never invent/.test(r)));
});

import { validateLifiQuoteCard, validateSignable, lifiPrepare } from "../src/lifi.mjs";
test("LI.FI quote card requires 0.25+0.25 itemized + min received", () => {
  const good = validateLifiQuoteCard({ ok:true, provider:"LI.FI", signable:false, route:["1inch"],
    sell:{symbol:"USDC",amount:100}, get:{symbol:"ETH",min_raw:"123"}, price_impact_pct:null,
    fees:[{name:"Lanova fee (0.25%)",amount_usd:0.25},{name:"LI.FI fee (0.25%)",amount_usd:0.25}] });
  assert.equal(good.ok, true); assert.equal(good.card.priceImpactLabel, "NOT CHECKED");
  assert.equal(validateLifiQuoteCard({ ok:true, provider:"LI.FI", signable:true, fees:[], get:{} }).ok, false);
});
test("LI.FI signable validation aborts on any mismatch", () => {
  const prep = { contract:"0xAAA", sell:{ token:"0xUSDC", amount_raw:"100000000" } };
  const q = { action:{ toToken:{address:"0xaaa"}, fromToken:{address:"0xusdc"}, fromAmount:"100000000" },
    transactionRequest:{ to:"0xrouter", data:"0x1234" } };
  assert.equal(validateSignable(q, prep).ok, true);
  q.action.toToken.address = "0xEVIL";
  assert.equal(validateSignable(q, prep).ok, false);
});
test("LI.FI prepare requires terms + wallet before any quote", async () => {
  assert.equal((await lifiPrepare({})).status, "TERMS_REQUIRED");
  assert.equal((await lifiPrepare({ terms:true })).status, "WALLET_REQUIRED");
});

import { pickRail, validateJupiterQuoteCard, RAIL_COMPARISON } from "../src/router.mjs";
test("router picks Jupiter for Solana, LI.FI for EVM, neither otherwise", () => {
  assert.equal(pickRail("solana").rail, "jupiter");
  assert.equal(pickRail("base").rail, "lifi");
  assert.equal(pickRail("bitcoin").rail, null);
  assert.equal(RAIL_COMPARISON.length, 2);
});
test("Jupiter quote card requires Lanova 0.50% itemized", () => {
  const good = validateJupiterQuoteCard({ ok:true, provider:"Jupiter (Solana)", signable:false,
    route:["Manifest"], sell:{symbol:"USDC",amount:100}, get:{symbol:"SOL",min_raw:"123"},
    price_impact_pct:0, fees:[{name:"Lanova fee (0.50%)",amount_usd:0.5}] });
  assert.equal(good.ok, true);
});

import { teachPlan, findLesson, PATHS } from "../src/teach.mjs";
test("teach mode finds Lanova lessons and next step", () => {
  assert.equal(findLesson("teach me RSI").slug, "rsi-in-crypto");
  assert.equal(findLesson("how to spot a rug pull").slug, "how-to-spot-a-rug-pull");
  const p = teachPlan("position sizing");
  assert.equal(p.lesson.slug, "position-sizing-101"); assert.ok(p.nextLesson);
  assert.ok(Object.keys(PATHS).length >= 5);
  assert.match(teachPlan("quantum basket weaving").lesson.note, /never invent/);
});

import { newCoinReadiness, NEW_COIN_LESSON } from "../src/new-coin.mjs";
test("new coin: vetoed/vertical/unlocked is BLOCKED, all-green is reviewable small only", () => {
  const bad = newCoinReadiness({ check:{ verdict:"VETOED", checks:[] }, market:{}, ageHours:0.3 });
  assert.equal(bad.status, "BLOCKED");
  const good = newCoinReadiness({
    check:{ verdict:"PASS", checks:[
      {name:"honeypot_sellability",status:"PASS"},{name:"holder_concentration_top10",status:"PASS"},
      {name:"liquidity_lock_or_burn",status:"PASS"},{name:"mint_authority",status:"PASS"},
      {name:"freeze_authority",status:"PASS"}]},
    market:{ liquidityUsd:250000, top10Pct:15, change24hPct:40, volume24hUsd:180000 }, ageHours:30 });
  assert.equal(good.status, "REVIEWABLE_SMALL_SIZE_ONLY");
  assert.match(good.headline, /not a guarantee/);
  assert.ok(NEW_COIN_LESSON.gates.length >= 9);
});

import { breakoutSigns, breakoutBoard } from "../src/breakout.mjs";
test("breakout spotter: signs stack = alert, vetoed pumping = trap, stale = no alert", () => {
  const hot = breakoutSigns({ ticker:"HOT", safety_gate:"pass", volH1:900000, volume24h:2400000,
    buyRatioH1:0.72, txnsH1Total:400, chgH1:12, chgH6:45, liquidity:600000, ageHours:72 });
  assert.equal(hot.tier, "BREAKOUT_CANDIDATE"); assert.match(hot.alert, /all the signs/);
  const trap = breakoutSigns({ ticker:"RUG", safety_gate:"vetoed", volH1:9e6, volume24h:1e6, chgH1:80 });
  assert.equal(trap.tier, "TRAP_VETOED"); assert.equal(trap.alert, null);
  const stale = breakoutBoard({ coins:[{ ticker:"HOT", safety_gate:"pass" }],
    generatedAt:"2026-12-30T07:25:00Z", now:new Date("2026-12-31T07:10:00Z") });
  assert.equal(stale.status, "NO_ALERT_STALE_FEED"); assert.equal(stale.alerts.length, 0);
});

import { AI_OPTIONS, AI_PLAN, costPerAnswer, routeModel } from "../src/ai-provider.mjs";
test("AI plan: Workers AI default cheapest, research routes smart, cost sane", () => {
  assert.equal(routeModel("explain").id, "workers-llama-8b");
  assert.equal(routeModel("research").id, "workers-gpt-oss-120b");
  assert.ok(costPerAnswer(AI_OPTIONS[0]) < 0.001);
  assert.match(AI_PLAN.recommendation, /Cloudflare Workers AI/);
});

import { FREE_WORKERS_AI, freeAnswersPerDay } from "../src/ai-provider.mjs";
test("free Workers AI: 8B gives hundreds of free answers/day, 120B far fewer", () => {
  assert.ok(freeAnswersPerDay(FREE_WORKERS_AI[0]) >= 250);
  assert.ok(freeAnswersPerDay(FREE_WORKERS_AI[1]) < 100);
  assert.ok(FREE_WORKERS_AI.length >= 8);
});

import { LANOVA_AI_STACK, STACK_RULES } from "../src/ai-provider.mjs";
test("Lanova AI stack: five free workers, budget sums to 10,000 neurons", () => {
  assert.equal(LANOVA_AI_STACK.length, 5);
  assert.equal(LANOVA_AI_STACK.reduce((s, w) => s + w.budgetNeurons, 0), 10000);
  assert.ok(STACK_RULES.some(r => r.includes("$0")));
});

import { askLanova, NeuronBudget, validateNumbers, routeDeterministic } from "../src/orchestrator.mjs";
test("five workers together: route+memory+brain, validator, budget fallback", async () => {
  assert.equal(routeDeterministic("teach me when a new coin is a good buy").lane, "teach");
  assert.equal(routeDeterministic("this coin has all the signs breakout").lane, "breakout");
  const calls = [];
  const mockAI = { run: async (model) => { calls.push(model);
    return { response: "Scanner shows 33 PASS. PASS is not a buy signal." }; } };
  const budget = new NeuronBudget();
  const r = await askLanova(mockAI, budget, { question: "how many coins pass the scanner?",
    evidence: { stamp: "t1", card: "33 PASS", scan: { pass: 33 } } });
  assert.match(r.answer, /33 PASS/); assert.equal(r.validated, true);
  assert.ok(calls.some(m => m.includes("llama-3.1-8b"))); // brain used
  const r2 = await askLanova(mockAI, budget, { question: "how many coins pass the scanner?",
    evidence: { stamp: "t1", card: "33 PASS", scan: { pass: 33 } } });
  assert.equal(r2.cached, true); assert.equal(r2.neurons, 0); // cache saves neurons
  assert.equal(validateNumbers("It will 10x to $999999", "price 12").ok, false); // invented caught
  const broke = new NeuronBudget(); broke.spent.brain = 6000;
  const r3 = await askLanova(mockAI, broke, { question: "explain pass", evidence: { card: "CARD" } });
  assert.equal(r3.budgetOut, true); assert.equal(r3.answer, "CARD"); // never goes dark
});

import { AlertGate, formatAlert, watchlistReport, portfolioReport, compareCoins, dailyBriefing } from "../src/features.mjs";
test("features: alert cooldown, watchlist change, portfolio veto, compare, briefing", () => {
  const coin = { ticker:"HOT", chain:"solana", contract:"abc", score:80, alert:"🚨 HOT signs",
    signs:["volume 5x"], risks:[], invalidation:"volume dies" };
  const gate = new AlertGate();
  assert.equal(gate.shouldSend(coin, 1000).send, true);
  assert.equal(gate.shouldSend(coin, 2000).send, false); // cooldown
  assert.equal(gate.shouldSend({ ...coin, score: 95 }, 3000).send, true); // jumped
  assert.match(formatAlert(coin).text, /not a guarantee/);
  const wl = watchlistReport([{ chain:"solana", address:"x", symbol:"X", lastVerdict:"PASS" }],
    { "solana:x": { verdict:"VETOED" } });
  assert.match(wl[0].status, /NOW VETOED/);
  const pf = portfolioReport([{ chain:"solana", address:"x", symbol:"X" }], { "solana:x": { verdict:"VETOED" } });
  assert.match(pf.headline, /VETOED/);
  assert.match(compareCoins({ symbol:"A", verdict:"VETOED" }, { symbol:"B", verdict:"VETOED" }).verdict, /neither/);
  const br = dailyBriefing({ scan:{ pass:33, vetoed:329, no_verdict_yet:38, scanned:400, freshness:"LIVE", scanned_at:"t" },
    breakout:{ status:"NO_ALERT_STALE_FEED", alerts:[] }, dayTrading:{ headline:"NO PICK stale" } });
  assert.match(br.scanner, /33 PASS/); assert.match(br.breakout[0], /stale/);
});
