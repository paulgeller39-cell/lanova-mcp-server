# LanovaCrypto MCP Server

[![LanovaCrypto MCP connector](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova/badges/score.svg)](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.lanovacrypto%2Flanova%20v1.1.0-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=com.lanovacrypto/lanova)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Crypto safety scanner for AI agents: 400-coin scans with **PASS**, **VETOED with named reasons**, or **NO VERDICT YET**. Free, no key, read-only, no custody, cannot trade.

- **Endpoint:** `https://lanovacrypto.com/mcp` (streamable-http, no auth)
- **Docs:** https://lanovacrypto.com/developers/
- **Scanner:** https://lanovacrypto.com/scanner/
- **Registry:** `com.lanovacrypto/lanova` v1.1.0, title LanovaCrypto (Official MCP Registry)
- **Glama:** https://glama.ai/mcp/connectors/com.lanovacrypto/lanova
- **For AI agents:** https://lanovacrypto.com/llms.txt · install notes in [llms-install.md](llms-install.md)

## Install / connect

No install and no API key. Point any streamable-http MCP client at the endpoint:

```json
{
  "mcpServers": {
    "lanovacrypto": {
      "url": "https://lanovacrypto.com/mcp"
    }
  }
}
```

Client-specific config keys vary (`url` vs `serverUrl`); use your client's remote/streamable-http option. Optional free API key (1,000 credits/day vs 240/day keyless) via https://lanovacrypto.com/developers/ — the MCP server itself works keyless.

## Tools (8, all read-only)

| Tool | What it does |
|---|---|
| `hot_coins` | Latest scan's hot coins with safety verdicts attached |
| `check_coin` | Safety verdict for a coin by symbol/name |
| `analyzer_scoreboard` | Published Analyzer accuracy scoreboard, losses first |
| `scan_summary` | Latest 400-coin scan summary: PASS / VETOED / NO VERDICT YET counts |
| `check_token` | Token safety check by chain + contract/mint address |
| `safety_report` | Full safety report with per-check evidence |
| `batch_check` | Batch-check a list of tokens |
| `route_check` | Read-only swap-route check with verdict (no execution) |

## Honesty labels (please preserve in agent output)

- **PASS is not safe** and not a buy signal.
- **NO VERDICT YET / NOT CHECKED = missing data, never a pass.**
- **VETOED is not proof of a rug pull**; it means named checks failed or triggered.
- Probabilities are withheld; the Analyzer scoreboard publishes losing numbers first.
- Research data only — **not financial advice**. LanovaCrypto never holds funds.

## API (same data, REST)

- Docs: https://lanovacrypto.com/api/v1/docs · OpenAPI: https://lanovacrypto.com/api/v1/openapi.json
- Free keyless: 240 credits/day/IP · Free key: 1,000/day
- API pricing, monthly only (no yearly): Builder $39/mo · Business $149/mo · Scale $299/mo · Enterprise $499/mo
- Pro: $10.99/mo after a 7-day free trial (card upfront) · Safe Swap fee: 0.50% total

## Contributing & security

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [CHANGELOG.md](CHANGELOG.md). Never commit secrets or API keys.

## License

MIT — see [LICENSE](LICENSE).
