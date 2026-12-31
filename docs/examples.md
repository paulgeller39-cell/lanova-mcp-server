# LanovaCrypto MCP — Examples

Real output snapshots (2026-12-30, America/Chicago). Numbers change every scan — always check `scanned_at` / `age_seconds` / `freshness` in live responses. PASS is not safe and not a buy signal. NO VERDICT YET / NOT CHECKED = missing data, never a pass. Not financial advice.

## Try it in 30 seconds (no key, no install)

```bash
curl -s -X POST https://lanovacrypto.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"scan_summary","arguments":{}}}'
```

## Example: `scan_summary` (snapshot)

```json
{
  "scanned_at": "2026-12-31T03:05:32Z",
  "age_seconds": 481,
  "freshness": "LIVE",
  "tier": "free_keyless",
  "scanned": 400,
  "pass": 32,
  "vetoed": 328,
  "no_verdict_yet": 40,
  "reconciled": true,
  "reconciliation": "scanned = pass + vetoed + no_verdict_yet"
}
```

Reading it: of 400 coins scanned, only 32 passed the audited gate (PASS is demoted to NO VERDICT YET unless honeypot/sellability + top-10 holder concentration + liquidity lock/burn were all checked). 328 were VETOED with named reasons available per coin.

## Example prompts for your agent

- "Use LanovaCrypto scan_summary — how many of the 400 passed, and how fresh is the scan?"
- "Check this token with LanovaCrypto check_token (chain + contract address) and list every failed check by name. If it's NO VERDICT YET, say what's missing — don't call it safe."
- "Show me LanovaCrypto's analyzer_scoreboard, losses first, before quoting any win rate."
- "Before I swap, run route_check and tell me the verdict and reasons. Do not execute anything."

> Ticker warning: tickers collide across chains (many unrelated tokens share a symbol). Always verify by contract/mint address with `check_token`, not ticker alone.

## Go further

- Free key (1,000/day vs 240/day keyless): https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_free_key
- Pricing (monthly only, Builder $39/mo): https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_pricing
- Install configs per client: [../llms-install.md](../llms-install.md)
