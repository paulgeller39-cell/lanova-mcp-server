# Lanova Crypto MCP Server

Free crypto safety verdicts for AI agents. Before a memecoin buy approval, your agent calls Lanova and gets PASS / VETOED / NO VERDICT YET with the named reasons — honeypot sellability, top-10 holder concentration, LP lock/burn, liquidity, mint/freeze authority — for 400 coins per scan. Missing data is labeled NO VERDICT YET, never a pass, and every result shows its freshness age (LIVE/DELAYED/STALE).

Hosted remote server (streamable-http). Read-only. No API key, no OAuth, no trading, no custody, no keys handled.

## Install (remote, free, no key)

Add to your MCP client config:

```json
{ "mcpServers": { "lanova": { "url": "https://lanovacrypto.com/mcp" } } }
```

That is the whole install. tools/list returns 8 read-only tools: hot_coins, check_coin, analyzer_scoreboard, scan_summary, check_token, safety_report, batch_check, route_check.

Listed on Glama: [Lanova Crypto Analyzer](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova).

## Example

Call check_coin with a token address before approving a buy; proceed only on PASS, surface the named reasons on VETOED, and treat NO VERDICT YET as unknown — never as safe.

## Pricing

Safety verdicts are free forever (keyless API 240 credits/day, free MCP). Paid tiers buy volume, never a different verdict: Builder $39/mo (10,000 credits/day), Business $149/mo (66,666/day), Scale $299/mo (200,000/day), Enterprise $499/mo (500,000/day), live on Whop with automatic activation. Docs: https://lanovacrypto.com/developers/

Honesty line: our analyzer is still calibrating with 0 proved predictions, we publish wins and losses, and we never promise profits. Research data, not financial advice.

I run Lanova. — Paul Geller, https://lanovacrypto.com
