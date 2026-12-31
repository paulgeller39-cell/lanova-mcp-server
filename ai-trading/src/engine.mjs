// LanovaCrypto AI Research & Trading — core decision engine.
// Honesty rules (non-negotiable):
//  - PASS is not a buy signal and not a safety guarantee.
//  - NO VERDICT YET / NOT CHECKED = missing data, never a pass.
//  - A probability is published ONLY from a labelled outcome cohort that
//    clears the calibration gate. Before that it is withheld, with the reason.
//  - The AI sets up a trade; the user signs it in their own wallet.
//    Lanova never holds funds or keys. VETOED setups are blocked by default.

export const CORE_CHECKS = [
  "authenticity", "mint_authority", "freeze_authority", "liquidity",
  "liquidity_lock", "top10_holders", "largest_wallet", "creator_history",
  "previous_launches", "sellability", "wash_trading",
  "volume_liquidity_activity", "honeypot", "dangerous_permissions",
];

export const FEE = { totalPct: 0.5, solana: { lanovaPct: 0.5, routerPct: 0 },
  lifi: { lanovaPct: 0.25, routerPct: 0.25 } };

const norm = (s) => String(s || "").toUpperCase().replace(/[\s-]+/g, "_");

export function explainVerdict(input = {}) {
  const verdict = norm(input.verdict || input.audited_verdict || "NO_VERDICT_YET");
  const checks = Array.isArray(input.checks) ? input.checks : [];
  const passed = checks.filter((c) => norm(c.status) === "PASS");
  const failed = checks.filter((c) => ["FAIL", "FLAG", "VETOED"].includes(norm(c.status)));
  const missing = checks.filter((c) => ["NOT_CHECKED", "UNKNOWN", ""].includes(norm(c.status)));
  const line = (c) => `${c.name}: ${c.evidence || c.status || "no evidence recorded"}`;

  let headline, why, shouldTrade;
  if (verdict === "VETOED") {
    headline = "VETOED — do not trade this setup";
    why = failed.length ? failed.map(line) : ["Scanner vetoed it; named reason must be fetched before any setup."];
    shouldTrade = "no";
  } else if (verdict === "PASS") {
    headline = "PASS — no hard red flag fired at scan time (not a buy signal)";
    why = passed.map(line);
    shouldTrade = "only_if_your_plan_says_so";
  } else {
    headline = "NO VERDICT YET — missing data, never a pass";
    why = missing.length ? missing.map(line) : ["Required checks are incomplete."];
    shouldTrade = "wait_for_data";
  }
  return {
    verdict, headline, shouldTrade,
    whyPassed: verdict === "PASS" ? why : [],
    whyVetoed: verdict === "VETOED" ? why : [],
    whyNoVerdict: verdict !== "PASS" && verdict !== "VETOED" ? why : [],
    reasonsFor: passed.map(line),
    reasonsAgainst: [...failed.map(line), ...missing.map((c) => `NOT CHECKED — ${line(c)}`)],
    counts: { passed: passed.length, failed: failed.length, notChecked: missing.length, total: checks.length },
    scannedAt: input.scanned_at || null,
    freshness: input.freshness || "NOT_CHECKED",
    limitations: "PASS is not a safety guarantee or financial advice. Re-check before signing.",
  };
}

// Wilson score interval — the honest way to show a cohort probability.
export function wilsonInterval(wins, n, z = 1.96) {
  if (!n) return null;
  const p = wins / n, d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / d;
  return { low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}

// Tier-1 provisional gate (full gate: docs/PROBABILITY.md — walk-forward folds,
// ECE, Brier skill vs base rate, regime span, censored cap). This is the floor.
export const PROBABILITY_GATE = { minLabelledOutcomes: 400, minEvents: 50, minNonEvents: 50, maxIntervalWidth: 0.25 };

export function probability({ cohort, horizon = "24h", outcome = "up after costs" } = {}) {
  const n = cohort?.n ?? 0, wins = cohort?.wins ?? 0;
  if (!n || n < PROBABILITY_GATE.minLabelledOutcomes) {
    return { published: false, horizon, outcome, labelledOutcomes: n,
      display: "Calibrating — probability withheld",
      reason: `Only ${n} labelled outcomes; Tier-1 gate needs ${PROBABILITY_GATE.minLabelledOutcomes} matured outcomes with >=50 events and >=50 non-events, plus calibration skill vs base rate. A made-up % would be a lie. Evidence below is real; the % arrives when the cohort proves it.` };
  }
  if (wins < PROBABILITY_GATE.minEvents || n - wins < PROBABILITY_GATE.minNonEvents) {
    return { published: false, horizon, outcome, labelledOutcomes: n,
      display: "Calibrating — probability withheld",
      reason: `Cohort needs >=50 events and >=50 non-events (have ${wins}/${n - wins}).` };
  }
  const ci = wilsonInterval(wins, n);
  if (ci.high - ci.low > PROBABILITY_GATE.maxIntervalWidth) {
    return { published: false, horizon, outcome, labelledOutcomes: n, interval: ci,
      display: "Calibrating — interval too wide to publish",
      reason: "Cohort exists but the confidence interval is too wide to quote honestly." };
  }
  const p = wins / n;
  return { published: true, horizon, outcome, labelledOutcomes: n,
    probability: p, interval: ci,
    display: `${Math.round(p * 100)}% (${Math.round(ci.low * 100)}–${Math.round(ci.high * 100)}%, n=${n})`,
    reason: `Base rate of labelled ${horizon} outcomes (${outcome}) for coins in this verdict/evidence cohort. Past base rate, not a promise.` };
}

export function buildTradeSetup({ chain = "solana", fromSymbol = "SOL", toSymbol = "", toAddress = "",
  amountUsd = 0, verdict = "NO_VERDICT_YET", slippageBps = 100, acknowledgedNoVerdict = false } = {}) {
  const v = norm(verdict);
  const route = chain === "solana" ? "jupiter" : "lifi";
  const feeSplit = route === "jupiter" ? FEE.solana : FEE.lifi;
  const feeUsd = +(amountUsd * FEE.totalPct / 100).toFixed(4);
  const base = { chain, route, fromSymbol, toSymbol, toAddress, amountUsd, slippageBps,
    fee: { totalPct: FEE.totalPct, feeUsd, ...feeSplit, itemizedBeforeSigning: true },
    custody: "non-custodial — user signs in own wallet; Lanova never holds funds or keys",
    quoteExpiresSeconds: 30,
    signingChecklist: ["Re-check verdict + scanned_at", "Confirm route, price impact, min received",
      "Confirm 0.50% total fee itemized", "Confirm slippage", "Sign only if it matches your plan"] };
  if (v === "VETOED") return { ...base, status: "BLOCKED_VETOED",
    message: "Setup blocked: coin is VETOED. See whyVetoed. No sign button for a vetoed coin." };
  if (v !== "PASS") return { ...base, status: "BLOCKED_NO_VERDICT",
    message: "NO VERDICT YET = missing data, never a pass. Research only — no signing setup until core checks complete. (Matches live /trade/ gate.)" };
  if (!(amountUsd > 0) || !toAddress) return { ...base, status: "INCOMPLETE",
    message: "Need amount > 0 and destination token address to request a live quote." };
  return { ...base, status: "READY_TO_QUOTE",
    message: "Ready to request a live Jupiter/LI.FI quote and build an unsigned transaction for the user to sign. Quote must be re-fetched at signing; never sign a stale quote." };
}

// Which Lanova tools the AI pulls for a question. Deterministic planner first,
// LLM narrates only over returned, timestamped evidence.
export function researchPlan(question = "") {
  const q = question.toLowerCase();
  const tools = ["scan_summary"];
  if (/veto|pass|safe|rug|honeypot|check|contract|0x|[1-9a-hj-np-za-km-z]{32,}/i.test(q)) tools.push("check_token", "safety_report");
  if (/buy|sell|trade|swap|entry|exit|position|size/.test(q)) tools.push("check_token", "analyzer_scoreboard", "route_check");
  if (/rsi|macd|trend|chart|breakout|momentum|oversold|overbought/.test(q)) tools.push("analyzer_indicators", "screener");
  if (/news|story|why.*(up|down|moving)|catalyst/.test(q)) tools.push("stories_news");
  if (/fear|greed|sentiment|market|btc|bitcoin|dominance/.test(q)) tools.push("fear_greed", "btc_dominance");
  if (/funding|open interest|perpetual|long|short|liquidat/.test(q)) tools.push("derivatives");
  if (/hot|new coin|launch|today|best|pick/.test(q)) tools.push("hot_coins");
  return { question, tools: [...new Set(tools)],
    rules: ["Cite source + scanned_at for every number", "Missing = NOT CHECKED, never a pass",
      "PASS is not a buy signal", "Probability only if calibration gate clears",
      "Set up unsigned trade only; user signs"] };
}

export function decisionCard({ check, cohort, trade } = {}) {
  const explanation = explainVerdict(check || {});
  return { explanation, probability: probability({ cohort }),
    tradeSetup: trade ? buildTradeSetup({ ...trade, verdict: explanation.verdict }) : null,
    attribution: "Verdict by LanovaCrypto — https://lanovacrypto.com/" };
}
