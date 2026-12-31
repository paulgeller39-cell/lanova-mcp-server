// LI.FI or Jupiter? Both — the AI routes by chain, user never has to pick.
// Solana -> Jupiter (0.50% all Lanova, platformFeeBps=50, price impact shown,
// simulation-gated unsigned v0 tx, Phantom/Solflare sign).
// EVM (ethereum/base/arbitrum/...) -> LI.FI (0.25% Lanova + 0.25% LI.FI =
// 0.50% total, exact-amount approval, EVM wallet sign, status tracking).
// Same 0.50% total to the user either way. Cross-chain: not wired today
// (same-chain USDC -> established only) — say so, never promise a route
// the code cannot prepare.
import { lifiQuote, lifiPrepare, LIFI_CHAINS } from "./lifi.mjs";

const BASE = "https://lanovacrypto.com/api/trade";
const qs = (o) => "?" + new URLSearchParams(o).toString();

export function pickRail(chain = "") {
  const c = chain.toLowerCase();
  if (c === "solana") return { rail: "jupiter", why: "Solana coin -> Jupiter: best Solana routing, 0.50% fee all to Lanova, price impact + simulation check before signing." };
  if (LIFI_CHAINS.includes(c)) return { rail: "lifi", why: `${c} is EVM -> LI.FI: aggregates DEX/bridge routes, fee split 0.25% Lanova + 0.25% LI.FI = 0.50% total.` };
  return { rail: null, why: `Chain "${chain}" not wired for signing yet — research only. Wired: solana (Jupiter), ${LIFI_CHAINS.join(", ")} (LI.FI).` };
}

export function validateJupiterQuoteCard(q) {
  const problems = [];
  if (!q?.ok) problems.push(q?.error || "quote withheld");
  if (!/Jupiter/.test(q?.provider || "")) problems.push("provider is not Jupiter");
  if (q?.signable !== false) problems.push("read-only quote must be signable:false");
  if (!(q?.fees || []).some(f => /Lanova fee \(0\.50%\)/.test(f.name)))
    problems.push("Lanova 0.50% fee not itemized");
  if (!q?.get?.min_raw) problems.push("minimum received missing");
  return { ok: problems.length === 0, problems,
    card: q?.ok ? { provider: q.provider, route: q.route, sell: q.sell, get: q.get,
      priceImpactPct: q.price_impact_pct ?? null, fees: q.fees,
      expiresNote: q.quote_age_note } : null };
}

export async function routeQuote({ chain, contract, symbol, amountUsd }) {
  const { rail, why } = pickRail(chain);
  if (!rail) return { ok: false, rail, why, status: "CHAIN_NOT_WIRED" };
  if (rail === "lifi") return { rail, why, ...(await lifiQuote({ chain, contract, symbol, amountUsd })) };
  const r = await fetch(BASE + "/quote/" + qs({ lane: "established", chain, contract, symbol, amountUsd }));
  const q = await r.json().catch(() => ({}));
  return { rail, why, raw: q, ...validateJupiterQuoteCard(q) };
}

// Jupiter prepare: existing /api/trade/prepare returns unsigned v0
// swapTransaction + lastValidBlockHeight, withheld on simulationError,
// non-v0, or platformFee.feeBps !== 50. User signs in Phantom/Solflare.
export async function jupiterPrepare({ contract, symbol, amountUsd, wallet, terms }) {
  if (!terms) return { ok: false, status: "TERMS_REQUIRED" };
  if (!wallet) return { ok: false, status: "WALLET_REQUIRED", message: "Connect a Solana wallet first (public address only)." };
  const params = { lane: "established", chain: "solana", contract, symbol, amountUsd, wallet, terms: 1 };
  const r = await fetch(BASE + "/prepare/" + qs(params));
  const prep = await r.json().catch(() => ({}));
  if (!prep.ok || !prep.signable)
    return { ok: false, status: "PREPARE_WITHHELD", message: prep.error || "Prepare withheld. Nothing signable.", prep };
  return { ok: true, status: "READY_TO_SIGN", rail: "jupiter", prep,
    unsignedTx: prep.swapTransaction || prep.transaction || null,
    expiresNote: "Sign before lastValidBlockHeight passes; stale blockhash = discard and re-prepare.",
    signing: "User signs in Phantom/Solflare. Lanova never holds funds or keys." };
}

export async function routePrepare(args) {
  const { rail, why } = pickRail(args.chain);
  if (!rail) return { ok: false, rail, why, status: "CHAIN_NOT_WIRED" };
  const res = rail === "lifi" ? await lifiPrepare(args) : await jupiterPrepare(args);
  return { rail, why, ...res };
}

export const RAIL_COMPARISON = [
  { rail: "Jupiter", chains: "Solana", fee: "0.50% total, all Lanova (platformFeeBps=50)",
    strengths: "Best Solana routing, price impact shown, simulation gate, fast/cheap network fees",
    limits: "Solana only; PASS coins inspect-only; need SOL for network fee + possible token-account rent" },
  { rail: "LI.FI", chains: "EVM: ethereum, base, arbitrum, polygon, bsc, avalanche, optimism, linea, scroll, mantle",
    fee: "0.50% total = 0.25% Lanova + 0.25% LI.FI (fee=0.0025, never 0.005)",
    strengths: "Aggregates EVM DEX/bridge routes, status tracking, exact-amount approvals",
    limits: "Same-chain USDC->established only today (cross-chain/sell-side not wired); price impact NOT CHECKED; LI.FI US-terms/earn validity not yet proved in writing" },
];
