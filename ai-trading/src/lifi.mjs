// LI.FI lane for Lanova Expert — established EVM coins, AI sets up, user signs.
// Reuses Lanova's existing /trade/ server proxy (integrator=lanova, fee=0.0025
// => 0.25% Lanova + 0.25% LI.FI = 0.50% total; NEVER fee=0.005).
// Same-chain USDC -> established coin today; cross-chain/sell-side not wired,
// and the AI must say so. Gate is server-side: established+verified+fresh may
// sign; PASS inspect-only; VETOED / NO VERDICT never sign.
const BASE = "https://lanovacrypto.com/api/trade";
const qs = (o) => "?" + new URLSearchParams(o).toString();
async function get(path) {
  const r = await fetch(BASE + path);
  const d = await r.json().catch(() => ({}));
  if (!r.ok && !d.error) throw new Error(`LI.FI lane HTTP ${r.status}`);
  return d;
}

export function validateLifiQuoteCard(q) {
  const problems = [];
  if (!q?.ok) problems.push(q?.error || "quote withheld");
  if (q?.provider !== "LI.FI") problems.push("provider is not LI.FI");
  if (q?.signable !== false) problems.push("read-only quote must be signable:false");
  const fees = q?.fees || [];
  const lanova = fees.find(f => /Lanova fee \(0\.25%\)/.test(f.name));
  const lifi = fees.find(f => /LI\.FI fee \(0\.25%\)/.test(f.name));
  if (!lanova || !lifi) problems.push("fee split 0.25+0.25 not itemized");
  if (!q?.get?.min_raw) problems.push("minimum received missing");
  return { ok: problems.length === 0, problems,
    card: q?.ok ? { provider: "LI.FI", route: q.route, sell: q.sell, get: q.get,
      priceImpactPct: q.price_impact_pct ?? null, // null = NOT CHECKED, never invent
      priceImpactLabel: q.price_impact_pct == null ? "NOT CHECKED" : `${q.price_impact_pct}%`,
      fees, feeSentence: q.fee_sentence, expiresNote: q.quote_age_note,
      executionSeconds: q.execution_seconds ?? null } : null };
}

export async function lifiQuote({ chain, contract, symbol, amountUsd }) {
  const q = await get("/quote/" + qs({ lane: "established", chain, contract, symbol, amountUsd }));
  return { raw: q, ...validateLifiQuoteCard(q) };
}

// Prepare = re-gate + re-quote server-side, then LI.FI signable quote.
// Returns an UNSIGNED transactionRequest for the user's own wallet.
export function validateSignable(q, prep) {
  const problems = [];
  const act = q?.action || {}, txr = q?.transactionRequest || {};
  if (!txr.to || !txr.data) problems.push("no transactionRequest — nothing signable");
  if (!act.toToken || String(act.toToken.address).toLowerCase() !== String(prep.contract).toLowerCase())
    problems.push("destination token does not match reviewed contract — abort, sign nothing");
  if (!act.fromToken || String(act.fromToken.address).toLowerCase() !== String(prep.sell.token).toLowerCase())
    problems.push("sell token mismatch — abort, sign nothing");
  if (String(act.fromAmount) !== String(prep.sell.amount_raw))
    problems.push("amount mismatch — abort, sign nothing");
  return { ok: problems.length === 0, problems };
}

export async function lifiPrepare({ chain, contract, symbol, amountUsd, wallet, terms }) {
  if (!terms) return { ok: false, status: "TERMS_REQUIRED",
    message: "Terms/jurisdiction attestation required before prepare (server enforces terms=1)." };
  if (!/^0x[a-fA-F0-9]{40}$/.test(wallet || ""))
    return { ok: false, status: "WALLET_REQUIRED", message: "Connect an EVM wallet first (public address only)." };
  const params = { lane: "established", chain, contract, symbol, amountUsd, wallet, terms: 1 };
  const prep = await get("/prepare/" + qs(params));
  if (!prep.ok || !prep.signable)
    return { ok: false, status: "PREPARE_WITHHELD", message: prep.error || "Prepare withheld. Nothing signable.", prep };
  const q = await get("/lifi/quote-signable" + qs(params));
  const v = validateSignable(q, prep);
  if (!v.ok) return { ok: false, status: "VALIDATION_FAILED", problems: v.problems };
  const est = q.estimate || {};
  return { ok: true, status: "READY_TO_SIGN", prep, quote: q,
    review: { sell: prep.sell, getSymbol: symbol, expectedRaw: est.toAmount,
      minReceivedRaw: est.toAmountMin, approvalAddress: est.approvalAddress,
      approvalRule: "exact USDC amount only, never unlimited; re-quote after approval",
      fees: [...(prep.fees || []), ...(est.feeCosts || []), ...(est.gasCosts || [])],
      route: q.tool, executionSeconds: est.executionDuration ?? null,
      expiresNote: "Quote expires in ~60s. Re-quote at signing; abort if terms worsen." },
    unsignedTx: q.transactionRequest,
    signing: "User signs in own wallet (eth_sendTransaction). Lanova never holds funds or keys." };
}

export const lifiStatus = ({ txHash, fromChain, bridge }) =>
  get("/lifi/status" + qs({ txHash, ...(fromChain ? { fromChain } : {}), ...(bridge ? { bridge } : {}) }));

export const LIFI_CHAINS = ["ethereum", "base", "bsc", "arbitrum", "polygon",
  "avalanche", "optimism", "linea", "scroll", "mantle"];
export const LIFI_LIMITS = [
  "Same-chain USDC -> established coin only today; cross-chain and sell-side/exits not wired",
  "PASS coins inspect-only; VETOED / NO VERDICT never sign",
  "Slippage fixed 0.5% today; AI never widens it silently",
  "LI.FI earn/key validity and US-terms position: label NOT CHECKED until proved in writing",
  "$0 trade fees collected so far — never claim revenue",
];
