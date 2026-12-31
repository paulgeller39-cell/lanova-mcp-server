# Architecture — /ai-trading/

User question -> deterministic research planner (src/engine.mjs researchPlan)
-> tool pulls (Lanova API/MCP: scan_summary, check_token, safety_report,
hot_coins, analyzer_scoreboard, route_check + analyzer indicators, screener,
stories/news, fear-greed, derivatives) -> evidence bundle (source + scanned_at
on every number, NOT CHECKED where missing) -> decision card (verdict why,
for/against, gated probability) -> optional trade setup (quote -> unsigned tx
-> user signs) -> journal (D1) -> outcome labelling -> calibration.

LLM role: narrate and answer over the evidence bundle only. It may not invent
prices, checks, probabilities, quotes, or news. Every claim cites its tool
result. Cost guardrails: cache scan summary, per-IP rate limit, keyless quota
awareness (240 credits/day keyless, 1,000 free key), small model for routing,
larger model only for the final answer.

Cloudflare: Worker (src/worker.mjs) + D1 journal/cohorts + KV cache.
Deploy shadow-first (no production route), verify against live data, then
route lanovacrypto.com/ai-trading/*, purge, sample repeatedly, keep rollback.
SEO/AEO: indexable landing with answer-first copy, FAQ/schema, llms.txt entry,
markdown mirror /ai-trading.md, internal links from scanner/analyzer/trade.
