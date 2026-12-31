# LanovaCrypto examples — copy, paste, run

Free crypto safety verdicts for AI agents and apps. MCP endpoint `https://lanovacrypto.com/mcp` (Streamable HTTP, **8 read-only tools**, no key, no signup). Keyless REST: **240 credits/day**; free key **1,000/day**; paid API monthly only ($39/$149/$299/$499/mo), Pro $10.99/mo with a 7-day free trial. Docs: https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_developers

**Honesty labels, always:** PASS is not safe and not a buy signal. **NO VERDICT YET / NOT CHECKED = missing data, never a pass.** VETOED is not proof of a rug pull. Research data only, not financial advice. Verify tokens by contract/mint address, never by ticker (tickers collide).

## Pick your client

| File | Client | Where it goes |
|---|---|---|
| [`claude-desktop.json`](claude-desktop.json) | Claude Desktop | `claude_desktop_config.json` (remote servers go through `mcp-remote`) |
| [`cursor-mcp.json`](cursor-mcp.json) | Cursor | `~/.cursor/mcp.json` or `.cursor/mcp.json` |
| [`vscode-mcp.json`](vscode-mcp.json) | VS Code | `.vscode/mcp.json` (note: `servers`, not `mcpServers`) |
| [`curl.sh`](curl.sh) | Any shell | MCP `scan_summary` + REST summary/check calls |
| [`python_check.py`](python_check.py) | Python 3 (stdlib only) | REST scan summary + optional token check |
| [`node_check.mjs`](node_check.mjs) | Node 18+ | Same, with built-in `fetch` |

Claude Code one-liner:

```bash
claude mcp add --transport http lanovacrypto https://lanovacrypto.com/mcp
```

Then ask your agent: *"Use LanovaCrypto scan_summary — how many of the 400 passed, and how fresh is the scan?"* Verify with `tools/list`: expect **8** read-only tools (`hot_coins`, `check_coin`, `analyzer_scoreboard`, `scan_summary`, `check_token`, `safety_report`, `batch_check`, `route_check`).

## REST quickstart (no MCP client needed)

```bash
curl -s https://lanovacrypto.com/api/v1/scan/summary
curl -s https://lanovacrypto.com/api/v1/check/solana/<TOKEN_ADDRESS>
curl -s https://lanovacrypto.com/api/v1/safety/solana/<TOKEN_ADDRESS>
```

Every response carries `scanned_at`, `age_seconds`, and `freshness` (LIVE ≤10m · DELAYED 10–15m · STALE >15m). Read the timestamp, not the marketing. Free-tier attribution: link verdicts as "Verdict by LanovaCrypto".

## Explore

- [Scanner400 — live 400-coin scan](https://lanovacrypto.com/scanner/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_scanner)
- [Check a coin by contract](https://lanovacrypto.com/check/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_check)
- [Developer docs & free key](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_developers_explore)
- [Lanova Expert — AI trading research](https://lanovacrypto.com/ai-trading/?utm_source=github&utm_medium=repo&utm_campaign=mcp_examples_ai_trading)

Questions or built something? [Discussions](https://github.com/paulgeller39-cell/lanova-mcp-server/discussions) · [Issues](https://github.com/paulgeller39-cell/lanova-mcp-server/issues). If an example saved your agent from a bad token, a ⭐ on the repo helps other builders find it.
