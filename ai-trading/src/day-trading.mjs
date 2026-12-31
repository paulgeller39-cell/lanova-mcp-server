// Established coins + today's day-trading candidates + news, the Lanova way.
// Candidates are a REVIEW watchlist ranked by transparent evidence — not picks,
// not probability. Established backtest to date: top-5 35.5% net-positive,
// Brier worse than base rate, correct public output has been NO PICK.
// So: stale data or weak conditions => NO_PICK, said out loud.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const STALE_HOURS = 6;

export function scoreEstablished(coin, { news = [] } = {}) {
  const ind = coin.indicators || {};
  const why = [], risks = [];
  let score = 0;
  if (coin.data_status !== "indicators" || ind.rsi14 == null)
    return { symbol: coin.symbol, name: coin.name, rank: coin.rank, score: null,
      status: "NOT_CHECKED", why: [], risks: ["No indicator candles — missing data, never ranked as good."] };

  // Liquidity first: day trading needs exit liquidity.
  const vol = coin.volume_24h || 0;
  if (vol >= 1e9) { score += 20; why.push(`Deep liquidity: $${(vol/1e9).toFixed(1)}B 24h volume`); }
  else if (vol >= 1e8) { score += 14; why.push(`Good liquidity: $${Math.round(vol/1e6)}M 24h volume`); }
  else if (vol >= 2e7) { score += 7; why.push(`Tradable liquidity: $${Math.round(vol/1e6)}M 24h volume`); }
  else risks.push(`Thin volume $${Math.round(vol/1e6)}M — slippage/exit risk`);

  // Volume vs its own average: is today active?
  if (ind.vol_ratio >= 1.5) { score += 15; why.push(`Volume ${ind.vol_ratio}x its average — active today`); }
  else if (ind.vol_ratio >= 1) { score += 9; why.push(`Volume ${ind.vol_ratio}x average`); }
  else if (ind.vol_ratio < 0.6) risks.push(`Volume only ${ind.vol_ratio}x average — quiet, moves may not follow through`);

  // ATR: enough range to trade, not so much it trades you.
  if (ind.atr_pct >= 2 && ind.atr_pct <= 8) { score += 15; why.push(`ATR ${ind.atr_pct}% — tradable daily range`); }
  else if (ind.atr_pct > 12) risks.push(`ATR ${ind.atr_pct}% — very volatile, size down or skip`);
  else if (ind.atr_pct < 1.5) risks.push(`ATR ${ind.atr_pct}% — range may not cover fees/slippage`);

  // Trend + momentum, without chasing.
  if (ind.vs_ema20_pct > 0 && ind.vs_ema50_pct > 0) { score += 15; why.push("Above EMA20 and EMA50 — trend up"); }
  else if (ind.vs_ema20_pct > 0) { score += 8; why.push("Above EMA20, still below EMA50 — early turn, not confirmed"); }
  else risks.push(`Below EMA20 (${ind.vs_ema20_pct}%) — fighting the short trend`);
  if (ind.macd_hist_pct > 0) { score += 10; why.push("MACD histogram positive — momentum rising"); }
  if (ind.rsi14 >= 40 && ind.rsi14 <= 65) { score += 12; why.push(`RSI ${ind.rsi14} — room to move, not overbought`); }
  else if (ind.rsi14 > 75) risks.push(`RSI ${ind.rsi14} — overbought, chasing risk`);
  else if (ind.rsi14 < 30) { score += 4; why.push(`RSI ${ind.rsi14} — oversold bounce watch, higher risk`); risks.push("Oversold can stay oversold"); }
  if (coin.chg24 >= 1 && coin.chg24 <= 8) { score += 8; why.push(`+${coin.chg24.toFixed(1)}% in 24h — moving, not vertical`); }
  else if (coin.chg24 > 15) risks.push(`+${coin.chg24.toFixed(1)}% in 24h — vertical, late-entry risk`);
  else if (coin.chg24 < -8) risks.push(`${coin.chg24.toFixed(1)}% in 24h — falling knife risk`);

  const coinNews = news.filter(n => (n.symbols || []).includes(coin.symbol) ||
    new RegExp(`\\b${coin.symbol}\\b|${coin.name}`, "i").test(n.headline || ""));
  if (coinNews.length) { score += 5; why.push(`News catalyst: ${coinNews[0].headline}`); }

  return { symbol: coin.symbol, name: coin.name, rank: coin.rank, price: coin.price,
    chg24: coin.chg24, score: clamp(Math.round(score), 0, 100),
    scoreLabel: "evidence score — NOT a probability, NOT a pick",
    why, risks, news: coinNews.slice(0, 3),
    invalidation: `Loses EMA20 (${ind.vs_ema20_pct}% vs EMA20 now) or volume dies below 0.6x average`,
    likelyRangeToday: coin.likely_range_today || null,
    lanova: { coin: `https://lanovacrypto.com/coins/${coin.id}/`, screener: "https://lanovacrypto.com/screener/",
      analyzer: "https://lanovacrypto.com/analyzer/", trade: "https://lanovacrypto.com/trade/" } };
}

export function dayTradingBoard({ coins = [], news = [], fearGreed = null,
  generatedAt = null, now = new Date(), topN = 5, maxRank = 100 } = {}) {
  const ageHours = generatedAt ? (now - new Date(generatedAt)) / 3.6e6 : null;
  const stale = ageHours == null || ageHours > STALE_HOURS;
  const STABLE = new Set(["USDT","USDC","DAI","USDS","PYUSD","RLUSD","U","FDUSD","TUSD","USDE","USD1"]);
  const established = coins.filter(c => (c.rank ?? 999) <= maxRank
    && !STABLE.has(c.symbol) && !/stable|usd coin|tether/i.test(c.name || "")
    && (c.volume_24h || 0) >= 5e7); // day-trading eligibility: established, non-stable, liquid
  const ranked = established.map(c => scoreEstablished(c, { news }))
    .filter(c => c.score != null).sort((a, b) => b.score - a.score);
  const candidates = ranked.slice(0, topN);
  const weak = !candidates.length || candidates[0].score < 45;
  return {
    date: now.toISOString().slice(0, 10),
    status: stale ? "NO_PICK_STALE_DATA" : weak ? "NO_PICK_WEAK_CONDITIONS" : "REVIEWABLE_CANDIDATES",
    headline: stale
      ? `NO PICK for today yet — established data is ${ageHours?.toFixed(1)}h old (stale). Watchlist below is from the last snapshot, not today.`
      : weak ? "NO PICK today — conditions too weak. Sitting out is a position."
      : "Today's day-trading candidates to review — ranked by evidence, with why and risks. Not picks, not probability.",
    dataAgeHours: ageHours == null ? null : +ageHours.toFixed(1),
    generatedAt, fearGreed,
    universe: `Established top ${maxRank}, non-stable, >=$50M volume (${established.length} eligible, ${ranked.length} with indicators)`,
    candidates, watchlist: ranked.slice(topN, topN + 5),
    rules: ["Evidence score is not a probability", "Check verdict/safety before any setup",
      "VETOED blocked, NO VERDICT research-only", "Size by max loss + ATR, 0.50% fee itemized, you sign",
      "Established backtest: top-5 35.5% net-positive to date — no proved edge claimed"],
    sources: ["https://lanovacrypto.com/screener/", "https://lanovacrypto.com/outlook/",
      "https://lanovacrypto.com/derivatives/", "https://lanovacrypto.com/fear-greed/",
      "https://lanovacrypto.com/stories/"],
  };
}

// "Ask about any news": answer only from Lanova Newsroom stories, dated + linked.
export function newsPlan(question = "") {
  return { question, sources: ["https://lanovacrypto.com/stories/", "https://lanovacrypto.com/stories.md",
      "https://lanovacrypto.com/reports/"],
    rules: ["Cite headline + story date + Lanova link for every claim",
      "Counts in a headline are as of that story, not today",
      "Name which coins a story touches and whether it changes their verdict/board status",
      "No story found = say so; never invent news, quotes, or catalysts",
      "Separate what happened from what it might mean; sentiment is not safety"] };
}
