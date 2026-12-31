// "When is a new coin actually a good buy?" — the Lanova lesson + checklist.
// Truth first: most new coins are NOT good buys. Live Scanner400 typically
// vetoes ~8 in 10 (e.g. 329 VETOED / 33 PASS / 38 NO VERDICT of 400).
// PASS alone is never a buy signal. A new coin is only REVIEWABLE — small
// size, plan first — when every gate below is green at the same time.
// Output is never "good buy guaranteed" and never a probability (calibrating).

export const NEW_COIN_LESSON = {
  title: "When is a new coin actually a good buy?",
  plainEnglish: "Almost never in its first minutes, and only rarely after. " +
    "A good-buy candidate is a coin that survived, proved it can be sold, " +
    "locked its liquidity, spread its holders, kept real volume without " +
    "going vertical — and still fits a small-size plan where losing 100% " +
    "doesn't hurt you. Everything else is gambling or exit liquidity for someone else.",
  gates: [
    "1. Verdict PASS with core checks actually checked (honeypot/sellability, top-10 holders, LP lock/burn). VETOED = never. NO VERDICT = not yet, missing data is not a pass.",
    "2. Survived time: at least 1 hour, ideally 24h+. The first minutes are where rugs and snipers live; surviving is evidence.",
    "3. Liquidity real and locked: above the $25k floor, preferably $100k+, LP locked or burned. No lock = creator can pull the floor out.",
    "4. Holders spread out: top-10 not dominating, no single wallet that can dump the chart, holder count growing.",
    "5. Creator can't cheat: mint + freeze authority revoked, no dangerous permissions, low/no tax, creator history clean (no prior rugs).",
    "6. Volume is real: buys and sells both happening, not wash trading, volume/liquidity sane — not one wallet painting the chart.",
    "7. Price structure, not chasing: not already vertical (+300% in an hour = you're the exit), holding support or building a second leg.",
    "8. A real reason people care: product/community/news catalyst — social buzz alone is not safety.",
    "9. Your plan before entry: size you can lose 100% of, invalidation price, take-profit ladder, sell route tested. No plan = no buy.",
  ],
  traps: [
    "Buying the first green candle on a minutes-old coin (snipers + rug window)",
    "PASS = safe to buy (it only means no hard red flag fired at scan time)",
    "Huge % gains in the headline with $5k liquidity (you can't exit)",
    "One whale / top-10 holding most supply (their sell is your crash)",
    "Averaging down a vetoed coin because it's 'cheap now'",
  ],
  guides: ["https://lanovacrypto.com/learn/the-new-coin-workflow/",
    "https://lanovacrypto.com/learn/how-to-spot-a-rug-pull/",
    "https://lanovacrypto.com/learn/how-our-scanners-grade-coins/",
    "https://lanovacrypto.com/learn/position-sizing-101/",
    "https://lanovacrypto.com/scanner/", "https://lanovacrypto.com/veto-wall/"],
  checkQuestion: "A coin is 20 minutes old, PASS, up 400%, liquidity $30k unlocked, top-10 holds 45%. Good buy? (Answer: no — too young, vertical, unlocked, concentrated. Watch, don't chase.)",
};

const norm = (s) => String(s || "").toUpperCase().replace(/[\s-]+/g, "_");

export function newCoinReadiness({ check = {}, market = {}, ageHours = null } = {}) {
  const verdict = norm(check.audited_verdict || check.verdict || "NO_VERDICT_YET");
  const checks = check.checks || [];
  const byName = Object.fromEntries(checks.map(c => [c.name, norm(c.status)]));
  const coreChecked = ["honeypot_sellability", "holder_concentration_top10", "liquidity_lock_or_burn"]
    .every(n => byName[n] === "PASS" || byName[n] === "FAIL");
  const gates = [];
  const gate = (name, status, detail) => gates.push({ name, status, detail });

  gate("Verdict PASS, core checks checked",
    verdict === "VETOED" ? "FAIL" : verdict === "PASS" && coreChecked ? "PASS" : "NOT_CHECKED",
    `verdict=${verdict}, coreChecked=${coreChecked}`);
  gate("Survived time (>=1h, ideally 24h+)",
    ageHours == null ? "NOT_CHECKED" : ageHours >= 1 ? "PASS" : "FAIL",
    ageHours == null ? "age unknown" : `${ageHours}h old`);
  gate("Liquidity >= $25k floor (prefer $100k+)",
    market.liquidityUsd == null ? "NOT_CHECKED" : market.liquidityUsd >= 25000 ? "PASS" : "FAIL",
    market.liquidityUsd == null ? "liquidity unknown" : `$${Math.round(market.liquidityUsd)}`);
  gate("LP locked or burned",
    byName.liquidity_lock_or_burn === "PASS" ? "PASS" : byName.liquidity_lock_or_burn === "FAIL" ? "FAIL" : "NOT_CHECKED",
    "from safety checks");
  gate("Holders spread (top-10 checked, not dominating)",
    market.top10Pct == null ? (byName.holder_concentration_top10 === "PASS" ? "PASS" : "NOT_CHECKED")
      : market.top10Pct <= 25 ? "PASS" : "FAIL",
    market.top10Pct == null ? "top10 % unknown" : `top10=${market.top10Pct}%`);
  gate("Mint/freeze revoked, no dangerous permissions",
    [byName.mint_authority, byName.freeze_authority].every(s => s === "PASS") ? "PASS"
      : [byName.mint_authority, byName.freeze_authority].some(s => s === "FAIL") ? "FAIL" : "NOT_CHECKED",
    "from safety checks");
  gate("Not vertical / chasing (24h move < +150%)",
    market.change24hPct == null ? "NOT_CHECKED" : market.change24hPct < 150 ? "PASS" : "FAIL",
    market.change24hPct == null ? "move unknown" : `${market.change24hPct}% in 24h`);
  gate("Real volume (>$25k 24h, buys+sells)",
    market.volume24hUsd == null ? "NOT_CHECKED" : market.volume24hUsd >= 25000 ? "PASS" : "FAIL",
    market.volume24hUsd == null ? "volume unknown" : `$${Math.round(market.volume24hUsd)}`);

  const failed = gates.filter(g => g.status === "FAIL");
  const missing = gates.filter(g => g.status === "NOT_CHECKED");
  const status = verdict === "VETOED" || failed.length ? "BLOCKED"
    : missing.length ? "NOT_YET" : "REVIEWABLE_SMALL_SIZE_ONLY";
  return { status, verdict, gates,
    headline: status === "BLOCKED"
      ? "Not a good buy — a hard gate failed. See which one; do not override it."
      : status === "NOT_YET"
        ? "Not yet — missing data. NO VERDICT/NOT CHECKED is never a pass. Watch it, re-check when checks complete."
        : "Reviewable candidate — every gate green right now. Still not a guarantee: small size you can lose 100% of, plan + invalidation first, PASS is not a buy signal.",
    probability: "Withheld — calibrating, 0 proved predictions. No % until the cohort earns it.",
    lesson: NEW_COIN_LESSON };
}
