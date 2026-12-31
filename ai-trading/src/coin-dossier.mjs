// Any-coin Lanova dossier: "tell me the data on any coin from Lanova."
// One file per coin, assembled only from Lanova surfaces. Every section is
// present; a section Lanova has no data for says NOT CHECKED — never blank,
// never guessed. Established coins and brand-new Scanner400 coins alike.
import { explainVerdict, probability } from "./engine.mjs";

const NOT = (what) => ({ status: "NOT_CHECKED", note: `Lanova has no ${what} for this coin yet — missing data, never a pass.` });
const has = (v) => v !== undefined && v !== null && v !== "";

export function coinDossier({ check = {}, market, indicators, safety, news, tracked, cohort } = {}) {
  const symbol = check.symbol || market?.symbol || null;
  const name = check.name || market?.name || null;
  const chain = check.chain || market?.chain || null;
  const address = check.address || market?.address || null;
  const explanation = explainVerdict(check);
  const slug = (symbol || name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return {
    coin: { symbol, name, chain, address,
      lanovaCoinPage: slug ? `https://lanovacrypto.com/coins/${slug}/` : null,
      safetyReport: chain && address ? `https://lanovacrypto.com/safety/` : null,
      checker: "https://lanovacrypto.com/check/", scanner: "https://lanovacrypto.com/scanner/",
      analyzer: "https://lanovacrypto.com/analyzer/", trade: "https://lanovacrypto.com/trade/" },
    verdict: { ...explanation,
      whyPassed: explanation.whyPassed, whyVetoed: explanation.whyVetoed },
    probability: probability({ cohort }),
    market: market && (has(market.priceUsd) || has(market.liquidityUsd))
      ? { status: "OK", priceUsd: market.priceUsd ?? null, change1hPct: market.change1hPct ?? null,
          change24hPct: market.change24hPct ?? null, change7dPct: market.change7dPct ?? null,
          volume24hUsd: market.volume24hUsd ?? null, liquidityUsd: market.liquidityUsd ?? null,
          marketCapUsd: market.marketCapUsd ?? null, holders: market.holders ?? null,
          source: market.source || "Lanova feed", asOf: market.asOf || check.scanned_at || null }
      : NOT("market/liquidity/holder data"),
    indicators: indicators && Object.values(indicators).some(has)
      ? { status: "OK", rsi14: indicators.rsi14 ?? null, macd: indicators.macd ?? null,
          ema20: indicators.ema20 ?? null, ema50: indicators.ema50 ?? null,
          vwap: indicators.vwap ?? null, atrPct: indicators.atrPct ?? null,
          bollinger: indicators.bollinger ?? null, source: indicators.source || "Lanova Analyzer",
          asOf: indicators.asOf || null, note: "Indicators describe what happened; not a prediction." }
      : NOT("indicator candles"),
    safety: safety?.checks?.length
      ? { status: "OK", checks: safety.checks }
      : (check.checks?.length ? { status: "OK", checks: check.checks } : NOT("safety checks")),
    trackedRecord: tracked && has(tracked.firstSeen)
      ? { status: "OK", firstSeen: tracked.firstSeen, gradeHistory: tracked.gradeHistory ?? null,
          returnSinceFirstSeenPct: tracked.returnSinceFirstSeenPct ?? null,
          peakPct: tracked.peakPct ?? null, drawdownPct: tracked.drawdownPct ?? null }
      : NOT("tracked record since first seen"),
    news: news?.length ? { status: "OK", headlines: news.slice(0, 5) } : NOT("news headlines"),
    whatWouldChangeIt: explanation.verdict === "VETOED"
      ? ["The named veto reason clears on a fresh scan (e.g. LP locked/burned, authority revoked, holders spread out)."]
      : explanation.verdict === "PASS"
        ? ["Any core check flipping to FAIL, liquidity draining, or holder concentration spiking on the next scan."]
        : ["Core checks completing (honeypot/sellability, top-10 holders, LP lock/burn) so a verdict can be issued."],
    attribution: "Data by LanovaCrypto — https://lanovacrypto.com/",
    limitations: "PASS is not a buy signal or safety guarantee. NOT CHECKED = missing data. Re-check before signing anything.",
  };
}

// Resolve a user query to a coin lookup. Ticker/name -> MCP check_coin;
// contract address -> chain+address check. Ambiguity = user picks, AI never guesses a contract.
export function resolveCoinQuery(query = "") {
  const q = query.trim();
  const evm = q.match(/0x[a-fA-F0-9]{40}/);
  if (evm) return { kind: "contract", address: evm[0], needsChain: true,
    tools: ["check_token", "safety_report"], note: "Ask/confirm chain if not stated." };
  const sol = q.match(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/);
  if (sol && sol[0].length >= 32 && /[a-z]/.test(sol[0]) && /[A-Z]/.test(sol[0]))
    return { kind: "contract", chain: "solana", address: sol[0], tools: ["check_token", "safety_report"] };
  const ticker = q.replace(/^(tell me about|data on|check|what about)\s+/i, "").trim();
  return { kind: "ticker_or_name", query: ticker, tools: ["check_coin", "hot_coins"],
    note: "If multiple coins share the ticker, show candidates and let the user pick — never guess the contract." };
}
