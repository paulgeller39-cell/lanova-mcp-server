# LanovaCrypto MCP Server

[![LanovaCrypto MCP connector](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova/badges/score.svg)](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.lanovacrypto%2Flanova%20v1.1.0-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=com.lanovacrypto/lanova)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Free tier](https://img.shields.io/badge/free-240%2Fday%20keyless%20%C2%B7%201%2C000%2Fday%20free%20key-brightgreen)](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_badge_free_key)

**Crypto safety scanner for AI agents.** 400-coin scans with **PASS**, **VETOED with named reasons**, or **NO VERDICT YET** — so your agent can say *why* a token failed, not just quote a price. Free, no key, read-only, no custody, cannot trade.

| Start free | Go further |
|---|---|
| **Connect in 60 seconds** — endpoint `https://lanovacrypto.com/mcp`, no auth (configs below) | **[Get a free key → 1,000/day](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_free_key)** (vs 240/day keyless) |
| **[See real example output](docs/examples.md)** — 400 scanned, 32 PASS, 328 VETOED in one live snapshot | **[Builder $39/mo → 10,000/day](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_builder)** · monthly only |
| [Live scanner](https://lanovacrypto.com/scanner/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_scanner) | [Developer docs](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_docs) |

⭐ **Star** this repo if it helps your agent avoid a bad token, and **Watch → Releases** to get notified of new tools — that's how other builders find it.

- **Endpoint:** `https://lanovacrypto.com/mcp` (streamable-http, no auth)
- **Registry:** `com.lanovacrypto/lanova` v1.1.0, title LanovaCrypto (Official MCP Registry) · [Glama](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova)
- **For AI agents:** [llms.txt](https://lanovacrypto.com/llms.txt?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_llms) · install notes in [llms-install.md](llms-install.md)

## Try it in 30 seconds (no install)

```bash
curl -s -X POST https://lanovacrypto.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"scan_summary","arguments":{}}}'
```

Expect reconciled counts (`scanned = PASS + VETOED + NO VERDICT YET`) with `scanned_at`, `age_seconds`, and `freshness` (LIVE ≤10m). Full snapshot + agent prompts: [docs/examples.md](docs/examples.md).

## Install / connect (copy-paste per client)

### Claude Code

```bash
claude mcp add --transport http lanovacrypto https://lanovacrypto.com/mcp
```

### Claude Desktop

Remote servers go through `mcp-remote` in `claude_desktop_config.json`:

```json
{ "mcpServers": { "lanovacrypto": { "command": "npx", "args": ["-y", "mcp-remote", "https://lanovacrypto.com/mcp"] } } }
```

### Cursor (`~/.cursor/mcp.json` or `.cursor/mcp.json`)

```json
{ "mcpServers": { "lanovacrypto": { "url": "https://lanovacrypto.com/mcp" } } }
```

### Cline (`cline_mcp_settings.json` — `type` is required)

```json
{ "mcpServers": { "lanovacrypto": { "type": "streamableHttp", "url": "https://lanovacrypto.com/mcp", "disabled": false, "autoApprove": [] } } }
```

### VS Code (`.vscode/mcp.json`)

```json
{ "servers": { "lanovacrypto": { "type": "http", "url": "https://lanovacrypto.com/mcp" } } }
```

### Windsurf (`mcp_config.json` — note `serverUrl`)

```json
{ "mcpServers": { "lanovacrypto": { "serverUrl": "https://lanovacrypto.com/mcp" } } }
```

Then ask: *"Use LanovaCrypto scan_summary — how many of the 400 passed, and how fresh is it?"* Verify with `tools/list`: expect **8** read-only tools.

## Tools (8, all read-only)

| Tool | What it does |
|---|---|
| `hot_coins` | Latest scan's hot coins with safety verdicts attached |
| `check_coin` | Safety verdict for a coin by symbol/name (tickers collide — verify contract) |
| `analyzer_scoreboard` | Published Analyzer accuracy scoreboard, losses first |
| `scan_summary` | Latest 400-coin scan summary: PASS / VETOED / NO VERDICT YET counts |
| `check_token` | Token safety check by chain + contract/mint address (14 named checks; extra rows are supporting evidence, not extra checks) |
| `safety_report` | Full safety report with per-check evidence |
| `batch_check` | Batch-check a list of tokens |
| `route_check` | Read-only swap-route check with verdict (no execution) |

## Honesty labels (please preserve in agent output)

- **PASS is not safe** and not a buy signal.
- **NO VERDICT YET / NOT CHECKED = missing data, never a pass.**
- **VETOED is not proof of a rug pull**; it means named checks failed or triggered.
- Probabilities are withheld; the Analyzer scoreboard publishes losing numbers first.
- Research data only — **not financial advice**. LanovaCrypto never holds funds.

## Pricing (monthly only — no yearly)

| Tier | Price | Credits/day |
|---|---|---|
| Keyless | Free, no signup | 240 |
| [Free key](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_tier_free) | Free | 1,000 |
| [Pro](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_tier_pro) | $10.99/mo, 7-day free trial | 5,000 |
| **[Builder](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_tier_builder)** | **$39/mo** | **10,000** |
| [Business](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_tier_business) | $149/mo | 66,666 |
| [Scale](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_tier_scale) | $299/mo | 200,000 |
| [Enterprise](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_tier_enterprise) | $499/mo | 500,000 |

Pro trial: card required upfront, auto-charge on day 8 unless cancelled in Whop. Safe Swap fee: 0.50% total, itemized before you sign. [Get a free key](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_pricing_free_key) · [Full pricing](https://lanovacrypto.com/pricing/?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_pricing)

Same data over REST: [API docs](https://lanovacrypto.com/api/v1/docs?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_api_docs) · [OpenAPI](https://lanovacrypto.com/api/v1/openapi.json?utm_source=github&utm_medium=repo&utm_campaign=mcp_readme_openapi)

## FAQ

**Do I need a key or wallet?** No. Keyless works immediately; a free key raises the daily limit. Read-only — no trading, no custody, no wallet keys ever.

**Why did so few coins PASS?** PASS is demoted to NO VERDICT YET unless core checks (honeypot/sellability, top-10 holder concentration, liquidity lock/burn) were actually verified. Missing data never counts as safe.

**Ticker or contract address?** Contract/mint address via `check_token`. Tickers collide across unrelated tokens.

**Hitting the limit?** That's the upgrade path: free key (1,000/day), then Builder $39/mo (10,000/day).

## Support & contributing

Questions, integration help, or a verdict you want explained: open an [issue](https://github.com/paulgeller39-cell/lanova-mcp-server/issues) — integration questions welcome, not just bugs. See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [CHANGELOG.md](CHANGELOG.md). Never commit secrets or API keys.

If LanovaCrypto saved your agent from a bad token, a ⭐ star helps other builders find it, and Watch → Releases keeps you posted on new tools.

## License

MIT — see [LICENSE](LICENSE).
