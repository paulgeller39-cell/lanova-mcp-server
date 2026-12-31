// Teach mode: anything you want to learn from Lanova, the AI teaches it.
// Grounded in Lanova Learn guides (cited, linked), taught in plain English
// with a live Lanova example, a check-your-understanding question, and the
// next lesson. Levels: beginner (no jargon), trader, builder/API.

export const PATHS = {
  "start-here": { title: "Start Here — crypto + Lanova basics", lessons: [
    ["what-is-crypto","What is crypto"],["wallets-and-self-custody","Wallets and self-custody"],
    ["how-to-use-a-crypto-scanner","How to use a crypto scanner"],
    ["how-our-scanners-grade-coins","How Lanova scanners grade coins (PASS/VETOED/NO VERDICT)"],
    ["how-to-read-a-safety-report","How to read a safety report"],
    ["the-new-coin-workflow","When is a new coin actually a good buy? (new-coin workflow)"]] },
  "stay-safe": { title: "Stay Safe — rugs, honeypots, red flags", lessons: [
    ["how-to-spot-a-rug-pull","How to spot a rug pull (14 checks)"],
    ["honeypots-and-unsellable-tokens","Honeypots and unsellable tokens"],
    ["token-red-flags-checklist","Token red flags checklist"],
    ["market-cap-fdv-liquidity-holders","Market cap, FDV, liquidity, holders"],
    ["liquidity-bands","Liquidity bands"],["social-buzz-vs-safety-score","Social buzz vs safety score"]] },
  "trade-smarter": { title: "Trade Smarter — indicators, sizing, fees", lessons: [
    ["candlesticks-and-timeframes","Candlesticks and timeframes"],["ema-and-trend","EMA and trend"],
    ["rsi-in-crypto","RSI in crypto"],["macd-in-crypto","MACD in crypto"],
    ["position-sizing-101","Position sizing 101"],["slippage-explained","Slippage explained"],
    ["crypto-fees-explained","Crypto fees explained (0.50% total)"],
    ["safe-swap-trading-desk","Safe Swap trading desk"],["cross-chain-swaps-explained","Cross-chain swaps (LI.FI)"],
    ["fear-and-greed-index","Fear and Greed index"],["buy-pressure-and-buy-ratio","Buy pressure and buy ratio"]] },
  "bots-and-proof": { title: "Bots & Proof — paper first, honest records", lessons: [
    ["how-trading-bots-work","How trading bots work"],["paper-trading","Paper trading"],
    ["how-to-set-up-a-paper-trading-bot","Set up a paper trading bot"],
    ["backtesting-without-lying","Backtesting without lying"],["forward-testing","Forward testing"],
    ["how-to-read-a-bot-track-record","How to read a bot track record"],
    ["kill-switches-and-loss-limits","Kill switches and loss limits"],
    ["how-to-set-up-a-live-trading-bot-safely","Set up a live bot safely"]] },
  "builder": { title: "Builder — API, MCP, data", lessons: [
    ["mcp-crypto-safety","MCP for AI agents"],["analyzer-v3","Analyzer v3.0 scoring (calibrating)"],
    ["how-to-collect-crypto-market-data","Collect crypto market data"],
    ["build-an-outcome-tracker","Build an outcome tracker"],
    ["how-lanova-move-check-works","How Lanova Move Check works"]] },
};
const url = (slug) => `https://lanovacrypto.com/learn/${slug}/`;
export const ALL_LESSONS = Object.entries(PATHS).flatMap(([path, p]) =>
  p.lessons.map(([slug, title]) => ({ path, pathTitle: p.title, slug, title, url: url(slug) })));

export function findLesson(topic = "") {
  const q = topic.toLowerCase().replace(/teach me|learn|explain|what is|how does|how do i/g, "").trim();
  const words = q.split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const scored = ALL_LESSONS.map(l => ({ l, score: words.filter(w =>
    l.title.toLowerCase().includes(w) || l.slug.includes(w)).length }))
    .filter(s => s.score > 0).sort((a, b) => b.score - a.score);
  return scored[0]?.l || null;
}

export function teachPlan(topic = "", { level = "beginner" } = {}) {
  const lesson = findLesson(topic);
  const path = lesson ? PATHS[lesson.path] : null;
  const idx = lesson ? path.lessons.findIndex(([s]) => s === lesson.slug) : -1;
  const next = lesson && path.lessons[idx + 1]
    ? { slug: path.lessons[idx + 1][0], title: path.lessons[idx + 1][1], url: url(path.lessons[idx + 1][0]) } : null;
  return {
    topic, level,
    lesson: lesson || { title: "Start Here path", url: "https://lanovacrypto.com/learn/",
      note: "No exact Lanova guide matched — start here and ask a follow-up; never invent a lesson Lanova doesn't have." },
    path: path?.title || null, nextLesson: next,
    howItTeaches: [
      "1. Plain-English answer first (beginner: no jargon; trader/builder: full depth)",
      "2. The Lanova way: how Lanova itself does/checks this, with the guide cited + linked",
      "3. Live example from Lanova data right now (scanner counts, a real verdict, today's board) with timestamp",
      "4. The trap: how people get hurt on this topic (rug, chasing, oversizing, stale data)",
      "5. Check understanding: one question back to you; then the next lesson in the path",
    ],
    rules: ["Teach only from Lanova guides + live Lanova data, cited",
      "PASS is not a buy signal; probability withheld until calibrated",
      "Paper before real money; position sizing before entries",
      "Unknown = say so and point to the Lanova page that answers it"],
    paths: Object.entries(PATHS).map(([id, p]) => ({ id, title: p.title, lessons: p.lessons.length })),
  };
}
