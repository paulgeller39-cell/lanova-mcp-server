# LanovaCrypto AI Research & Trading

**An expert in everything Lanova.** Ask AI anything about Lanova, trading, or crypto. It pulls the evidence, tells you why
a coin PASSed or was VETOED, gives a probability only when it's proved, and
sets up the trade for _you_ to sign.**

Live Expert: [lanovacrypto.com/ai-trading/](https://lanovacrypto.com/ai-trading/?utm_source=github&utm_medium=repo&utm_campaign=ai_trading_readme_live) ·
Scanner400: [/scanner/](https://lanovacrypto.com/scanner/?utm_source=github&utm_medium=repo&utm_campaign=ai_trading_readme_scanner) ·
Analyzer: [/analyzer/](https://lanovacrypto.com/analyzer/?utm_source=github&utm_medium=repo&utm_campaign=ai_trading_readme_analyzer) ·
Trade: [/trade/](https://lanovacrypto.com/trade/?utm_source=github&utm_medium=repo&utm_campaign=ai_trading_readme_trade) ·
Free API + MCP: [/developers/](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=ai_trading_readme_developers)

## Expert in everything Lanova

`src/lanova-knowledge.mjs` is the expert brain: a registry of every Lanova
surface (Scanner400, Analyzer, Check, Safety, Veto Wall, Trade, Command
Center, Bot Arena, Newsroom/Stories, Reports, Learn, Answers, Fear & Greed,
BTC Dominance, Derivatives, Screener, Volatility, Outlook, Pulse, Coins,
Convert, Gainers, Chart Desk, Compare, Methodology, Track Record,
Developers/API/MCP, Pricing, Tools/Widgets, Daily, Explore, About) with what
each knows, its live source to pull before answering, and canonical facts
(pricing, 0.50% fee, verdict meanings, custody). The AI routes every question
to the right Lanova surfaces, pulls live, cites Lanova URLs, labels stale
data STALE, and says NOT CHECKED instead of guessing.

## Any coin, full Lanova file

"tell me the data on any coin" -> `src/coin-dossier.mjs` assembles one dossier
per coin (established or brand-new): verdict + why passed/vetoed, gated
probability, price/liquidity/holders, RSI/MACD/EMA/VWAP/ATR, all safety
checks, tracked record since first seen, news, what would change the answer,
and Lanova links (coin page, safety, checker, scanner, analyzer, trade).
Sections Lanova has no data for say NOT CHECKED. Ticker ambiguity = user
picks; the AI never guesses a contract address.

## News, established coins, today's day trading

Ask about any news -> answers only from Lanova Newsroom stories, headline +
date + link, coins touched named, nothing invented. Ask which established
coins are best for today's day trading -> `src/day-trading.mjs` ranks eligible
established coins (top 100, non-stable, >=$50M volume) by transparent evidence:
liquidity, volume vs average, ATR range, EMA trend, RSI, MACD, 24h move, news
catalyst — each candidate with **why**, risks, and invalidation. Evidence score
is not a probability. Stale data (>6h) or weak conditions = **NO PICK**, said
out loud; the established backtest (top-5 35.5% net-positive) has no proved
edge yet, so candidates are a review watchlist, never guaranteed picks.

## LI.FI lane (established EVM coins)

`src/lifi.mjs` + UI panel: AI sets up a same-chain USDC -> established-coin
trade through LI.FI (Lanova server proxy, integrator=lanova, fee=0.0025 =
0.25% Lanova + 0.25% LI.FI = 0.50% total, itemized), validates destination /
sell token / amount against the reviewed contract (any mismatch aborts),
exact-amount USDC approval only (never unlimited), re-quote after approval,
unsigned `transactionRequest` signed in the user's own wallet, LI.FI status
tracking. Cross-chain and sell-side/exits are not wired yet and are labelled
as such. Verified live 2026-12-31: $100 USDC -> ETH via 1inch, fees
$0.2499 + $0.2499 + gas, min received shown, price impact NOT CHECKED.

## LI.FI or Jupiter? Both — auto-routed by chain

| Rail | Chains | Fee (0.50% total either way) | Why |
|---|---|---|---|
| Jupiter | Solana | 0.50% all Lanova (platformFeeBps=50) | Best Solana routing, price impact shown, simulation-gated unsigned tx |
| LI.FI | EVM (ethereum/base/arbitrum/polygon/bsc/avalanche/optimism/linea/scroll/mantle) | 0.25% Lanova + 0.25% LI.FI | Aggregates EVM routes, exact approvals, status tracking |

`src/router.mjs` picks the rail from the coin's chain; the user never chooses.
Verified live 2026-12-31: $100 USDC -> SOL via Jupiter/BisonFi ($99.48 out,
$0.50 Lanova fee) and $100 USDC -> ETH via LI.FI/1inch ($99.40 out).
Cross-chain/sell-side not wired yet — labelled, never promised.

## Teach me anything (Lanova Learn)

Anything you want to learn from Lanova, the AI teaches it: 5 paths (Start
Here, Stay Safe, Trade Smarter, Bots & Proof, Builder) over Lanova's real
Learn guides. Plain-English answer first, the Lanova way with guide cited,
a live Lanova example with timestamp, the trap to avoid, one check question,
then the next lesson. Beginner/trader/builder levels. No matched guide =
it says so and starts you at Learn — it never invents a lesson.

## When is a new coin actually a good buy?

Taught + checked by `src/new-coin.mjs`: most new coins are not good buys
(Scanner400 typically vetoes ~8 in 10). Reviewable only when every gate is
green together — PASS with core checks checked, survived 1h+ (ideally 24h),
liquidity above $25k (prefer $100k+) with LP locked/burned, holders spread,
mint/freeze revoked, real volume, not vertical, real catalyst, and a
small-size plan you can lose 100% of. Any hard fail = BLOCKED, missing data
= NOT YET. Never a guarantee, never a made-up probability.

## Breakout Spotter — "this coin right here has all the signs"

`src/breakout.mjs` watches every Scanner400 coin for early signs of a big
move: volume acceleration (last hour vs average hour), buy pressure, price
waking up without going vertical, 6h trend building, liquidity + turnover,
trade-count surge, survival age, safety PASS. Signs stack into tiers
WATCH -> HEATING -> BREAKOUT_CANDIDATE with a plain-English alert naming the
signs, risks, and invalidation. Safety first: a VETOED coin pumping is a
TRAP alert, never a buy alert. Stale feed (>30m) = no alert. Signs score is
not a probability; every alert gets outcome-labelled so accuracy is earned.

## Which AI powers it

Hybrid, cheapest-first (`src/ai-provider.mjs`, prices checked 2026-12-31):
Cloudflare Workers AI Llama 3.1 8B ($0.045/$0.384 per 1M) for everyday
answers and teaching, gpt-oss-120b ($0.35/$0.75) for deep research — both
inside the existing Cloudflare account with 10,000 free neurons/day.
Claude Haiku 5.5 / GPT Luna ($0.10/$0.50) are optional quality fallbacks.
The deterministic engine owns verdicts/numbers/gates; the LLM only narrates
an evidence pack, so a cheap model cannot invent a verdict. ~$0.0004/answer.

## Free Workers AI stack (decided)

Five free workers sharing 10,000 free neurons/day ($0): Llama 3.2 1B router
(500), Llama 3.1 8B main brain (6,000, ~180 answers/day), gpt-oss-120b smart
lane (2,500, ~18 deep answers/day), BGE-M3 embeddings (500), Whisper voice
(500). Engine/gates/alerts cost 0 neurons and keep answering from evidence
cards if the AI budget runs out. See `LANOVA_AI_STACK` in src/ai-provider.mjs.

## Five workers, one team (orchestrator)

`src/orchestrator.mjs` + `wrangler.toml` ([ai] binding, shadow, no prod route):
voice Whisper -> router Llama 1B (keywords first, 0 neurons) -> memory BGE-M3
(keyword fallback over 32 Lanova surfaces) -> engine evidence (0 neurons) ->
brain Llama 8B / smart gpt-oss-120b narrates evidence only -> number
validator rejects invented figures. Neuron budget per slot + answer cache;
budget out = evidence-card answers, section never dark, $0. Endpoints:
POST /api/ask, /api/voice, /api/ai-status.

## Features

Breakout alerts (Telegram/Discord format, 6h cooldown, re-alert on score
jump), watchlist verdict-change flags, portfolio check (vetoed holdings
shouted first), honest coin compare, and the Lanova Daily Briefing card.
All deterministic, 0 neurons. Endpoints: /api/watchlist /api/portfolio
/api/compare /api/briefing.

## How it works

1. **You ask** — "Should I buy this?", "Why was it vetoed?", "What's the setup?",
   anything about trading or crypto.
2. **AI pulls, it doesn't guess** — Scanner400 verdict + the 14 named safety
   checks, Analyzer indicators (RSI/MACD/Bollinger/EMA/VWAP/ATR), liquidity,
   holders, news, Fear & Greed, derivatives funding/OI, screener — each with
   source and `scanned_at`. Missing data is **NOT CHECKED**, never a pass.
3. **Decision card** — PASS / VETOED / NO VERDICT YET, *why it passed* or
   *why it was vetoed* (named checks, named evidence), reasons for and against.
4. **Probability, honestly** — a % is published only from labelled outcomes
   (cohort n ≥ 400, Wilson interval tight enough to quote). Until the gate
   clears it says **"Calibrating — probability withheld"**. No made-up numbers.
5. **Trade setup, you sign** — live Jupiter (Solana) / LI.FI (EVM + cross-chain)
   quote, route, price impact, min received, slippage, expiry, and the
   **0.50% total fee itemized before signing** (Solana: 0.50% Lanova;
   LI.FI: 0.25% LI.FI + 0.25% Lanova). It builds an *unsigned* transaction.
   Non-custodial: Lanova never holds funds or keys. **VETOED = setup blocked.**
   NO VERDICT YET = research only, no signing setup (matches the live /trade/ gate).
6. **Journal + calibration** — every setup is logged and outcome-labelled
   (1h / 24h / 7d, after costs) so the probability earns its way onto the page.

PASS is not a buy signal and not a safety guarantee. This is research tooling,
not financial advice. Pricing: Pro $10.99/month after a 7-day free trial,
monthly only; API from $39/month. Safe Swap fee 0.50% total.

## Run it

```bash
npm test                 # engine tests (verdict why, probability gate, fee, blocking)
npx serve public         # or open public/index.html — pulls the live Lanova API
```

No dependencies. Node ≥ 20. Keyless API: 240 credits/day/IP; free key
1,000/day at https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=ai_trading_readme_quota

## Layout

- `src/engine.mjs` — decision engine: verdict explanation, probability gate,
  trade-setup builder, research tool planner
- `src/lanova-client.mjs` — read-only Lanova API client
- `src/worker.mjs` — Cloudflare Worker API (`/api/research`, `/api/decision`,
  `/api/trade-setup`); deploy shadow-first, then route `/ai-trading/*`
- `public/index.html` — working UI against the live API
- `docs/` — architecture, probability calibration, signing integration, roadmap

## Status

MVP engine + UI + tests, built 2026-12-31. Next: wallet-connect signing
(Jupiter/LI.FI unsigned tx), D1 journal + outcome labelling, LLM narration
over returned evidence, deploy to lanovacrypto.com/ai-trading/ (shadow first,
verify in production). Mirror/real-money automation stays off until strong
evidence and explicit founder go.

MIT © LanovaCrypto. Verdict by LanovaCrypto — attribution required on free tier.
