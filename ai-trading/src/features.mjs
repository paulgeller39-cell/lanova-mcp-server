// Feature wave: breakout alerts, watchlist, portfolio check, compare, briefing.
// All deterministic (0 neurons); AI brain only narrates these cards on request.
import { breakoutSigns } from "./breakout.mjs";
import { newCoinReadiness } from "./new-coin.mjs";

// --- Breakout alerts: format + dedupe/cooldown so users aren't spammed ---
export class AlertGate {
  constructor(cooldownMin = 360) { this.cooldownMs = cooldownMin * 60000; this.sent = new Map(); }
  shouldSend(coin, now = Date.now()) {
    if (!coin.alert) return { send: false, why: "no alert tier" };
    const key = `${coin.chain}:${coin.contract || coin.ticker}`;
    const last = this.sent.get(key);
    if (last && now - last.at < this.cooldownMs && coin.score <= last.score + 10)
      return { send: false, why: "cooldown — already alerted, score not materially higher" };
    this.sent.set(key, { at: now, score: coin.score });
    return { send: true, why: last ? "score jumped — re-alert" : "first alert" };
  }
}
export function formatAlert(coin, channel = "telegram") {
  const lines = [coin.alert, "",
    ...coin.signs.map(s => `✅ ${s}`),
    ...(coin.risks.length ? ["", ...coin.risks.map(r => `⚠️ ${r}`)] : []),
    "", `Kill signal: ${coin.invalidation}`,
    `Check it: https://lanovacrypto.com/check/ · Scanner: https://lanovacrypto.com/scanner/`,
    "Signs, not a guarantee. PASS is not a buy signal. Small size, plan first. — LanovaCrypto"];
  return channel === "discord" ? { content: lines.join("\n").slice(0, 1900) }
    : { text: lines.join("\n"), parse_mode: "HTML", disable_web_page_preview: false };
}

// --- Watchlist: user coins re-checked every scan, changes flagged ---
export function watchlistReport(items = [], checks = {}) {
  return items.map(it => {
    const c = checks[`${it.chain}:${it.address}`];
    if (!c) return { ...it, status: "NOT_CHECKED", note: "No fresh Lanova check — never assume still safe." };
    const verdict = String(c.audited_verdict || c.verdict || "NO_VERDICT_YET").toUpperCase();
    const changed = it.lastVerdict && it.lastVerdict !== verdict;
    return { ...it, verdict, changed,
      status: verdict === "VETOED" ? "🚨 NOW VETOED — review exit now"
        : changed ? `⚠️ Verdict changed ${it.lastVerdict} -> ${verdict}`
        : verdict === "PASS" ? "PASS — still no hard red flag (not a buy signal)" : "NO VERDICT — data missing" };
  });
}

// --- Portfolio check: paste holdings, get verdict per coin + danger summary ---
export function portfolioReport(holdings = [], checks = {}) {
  const rows = holdings.map(h => {
    const c = checks[`${h.chain}:${h.address}`];
    const verdict = c ? String(c.audited_verdict || c.verdict || "NO_VERDICT_YET").toUpperCase() : "NOT_CHECKED";
    return { ...h, verdict,
      action: verdict === "VETOED" ? "Review exit — hard red flag fired"
        : verdict === "PASS" ? "Hold per your plan — PASS is not a buy/hold guarantee"
        : "Unknown — get a fresh check before adding" };
  });
  const vetoed = rows.filter(r => r.verdict === "VETOED");
  const unknown = rows.filter(r => ["NO_VERDICT_YET", "NOT_CHECKED"].includes(r.verdict));
  return { rows, summary: `${rows.length} holdings: ${rows.filter(r => r.verdict === "PASS").length} PASS, ` +
      `${vetoed.length} VETOED, ${unknown.length} unknown.`,
    headline: vetoed.length ? `🚨 ${vetoed.length} holding(s) VETOED: ${vetoed.map(r => r.symbol || r.address).join(", ")} — review exits first.`
      : unknown.length ? `⚠️ ${unknown.length} holding(s) unchecked — unknown is not safe.`
      : "No vetoes in this portfolio right now. Still not a guarantee — re-check every scan.",
    note: "Read-only check. Lanova never holds funds or keys; you sign every trade." };
}

// --- Compare two coins side by side, honest winner only on evidence ---
export function compareCoins(a, b) {
  const score = c => (c.verdict === "PASS" ? 40 : c.verdict === "VETOED" ? -100 : 0)
    + Math.min(30, (c.liquidityUsd || 0) / 10000) + (c.breakoutScore || 0) * 0.3
    - (c.top10Pct > 25 ? 20 : 0);
  const [sa, sb] = [score(a), score(b)];
  return { a: { ...a, evidenceScore: Math.round(sa) }, b: { ...b, evidenceScore: Math.round(sb) },
    verdict: a.verdict === "VETOED" && b.verdict === "VETOED" ? "Both VETOED — neither is a buy."
      : Math.abs(sa - sb) < 10 ? "Too close to call on evidence — no honest winner."
      : `${sa > sb ? a.symbol : b.symbol} leads on evidence (safety + liquidity + signs). Evidence lead is not a buy signal or probability.` };
}

// --- Daily briefing: the morning card ---
export function dailyBriefing({ scan, breakout, dayTrading, news = [], fearGreed = null }) {
  return { title: "Lanova Daily Briefing",
    scanner: scan ? `${scan.pass} PASS · ${scan.vetoed} VETOED · ${scan.no_verdict_yet} NO VERDICT of ${scan.scanned} (${scan.freshness}, ${scan.scanned_at})` : "Scanner unavailable — do not trade blind.",
    breakout: breakout?.alerts?.length ? breakout.alerts.map(a => a.alert)
      : breakout?.status === "NO_ALERT_STALE_FEED" ? ["No breakout alert — feed stale, refusing to guess."]
      : ["Nothing heating up right now. Quiet is information."],
    dayTrading: dayTrading?.headline || "No day-trading board yet.",
    fearGreed: fearGreed ? `Fear & Greed ${fearGreed.value} (${fearGreed.label}, ${fearGreed.date})` : "Fear & Greed not checked.",
    news: news.slice(0, 3),
    rule: "PASS is not a buy signal. Probability withheld until calibrated. Small size, plan first." };
}
export { breakoutSigns, newCoinReadiness };
