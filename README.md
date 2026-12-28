# Lanova Crypto MCP Server

Free crypto safety verdicts for AI agents. Before a memecoin buy approval, your agent calls Lanova and gets **PASS / VETOED / NO VERDICT YET** with the named reasons — honeypot sellability, top-10 holder concentration, LP lock/burn, liquidity, mint/freeze authority — for 400 coins per scan. Missing data is labeled **NO VERDICT YET**, never a pass, and every result shows its freshness age (LIVE/DELAYED/STALE).

Hosted remote server (streamable HTTP) at `https://lanovacrypto.com/mcp`. Read-only. No API key, no OAuth, no trading, no custody, no keys handled.

Glama connector: [Lanova Crypto Analyzer](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova) — Glama TDQS overall tier **A** (scored 2026-12-27).

Developer docs: [https://lanovacrypto.com/developers/](https://lanovacrypto.com/developers/)

[![Glama](https://img.shields.io/badge/Glama-Lanova%20Crypto%20Analyzer-0b1322)](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova)
[![Star on GitHub](https://img.shields.io/github/stars/paulgeller39-cell/lanova-mcp-server?style=social)](https://github.com/paulgeller39-cell/lanova-mcp-server)

## Install (remote, free, no key)

Endpoint for every client: `https://lanovacrypto.com/mcp`

### Cursor

In `~/.cursor/mcp.json` (or the project `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "lanova": {
      "url": "https://lanovacrypto.com/mcp"
    }
  }
}
```

### Claude Desktop

Claude Desktop's config file talks to local stdio servers. Bridge the remote endpoint with [`mcp-remote`](https://github.com/punkpeye/mcp-remote) in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "lanova": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://lanovacrypto.com/mcp"]
    }
  }
}
```

If your Claude Desktop build offers a custom connector URL instead, use `https://lanovacrypto.com/mcp` there. No key is required.

### Windsurf

In Cascade's `mcp_config.json`:

```json
{
  "mcpServers": {
    "lanova": {
      "serverUrl": "https://lanovacrypto.com/mcp"
    }
  }
}
```

That is the whole install. `tools/list` returns **8** read-only tools:

| Tool | What it does |
| --- | --- |
| `hot_coins` | Latest merged AlphaPulse + RawScan ranking, with `scanned_at`, age, and LIVE/DELAYED/STALE freshness |
| `check_coin` | One coin by contract address or ticker in the latest merged scan |
| `analyzer_scoreboard` | Published accuracy record, losing numbers first; probabilities withheld until Gate G4 passes |
| `scan_summary` | Reconciled scan counts: scanned = PASS + VETOED + NO VERDICT YET |
| `check_token` | Stored verdict for one token by chain and address, with per-check PASS/FAIL/NOT_CHECKED rows |
| `safety_report` | Published safety report summary for one token, or NOT CHECKED if none exists |
| `batch_check` | Up to 20 tokens by chain and address in one call |
| `route_check` | Read-only LI.FI route comparison, with an optional Lanova verdict. No execution, nothing signable |

## Example

Call `check_coin` with a token address before approving a buy. Proceed only on PASS, surface the named reasons on VETOED, and treat NO VERDICT YET as unknown — never as safe.

For a list of new tokens, call `batch_check` (up to 20). Use `route_check` only to inspect a LI.FI route; it does not place or sign a swap.

## Pricing

Safety verdicts are free forever (keyless API 240 credits/day, free MCP). Paid tiers buy volume, never a different verdict: Builder $39/mo (10,000 credits/day), Business $149/mo (66,666/day), Scale $299/mo (200,000/day), Enterprise $499/mo (500,000/day), live on Whop with automatic activation. Docs: [https://lanovacrypto.com/developers/](https://lanovacrypto.com/developers/)

Honesty line: our analyzer is still calibrating with 0 proved predictions, we publish wins and losses, and we never promise profits. Research data, not financial advice.

I run Lanova. — Paul Geller, [https://lanovacrypto.com](https://lanovacrypto.com)
