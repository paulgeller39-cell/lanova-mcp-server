# Contributing to LanovaCrypto MCP Server

Thanks for helping improve LanovaCrypto — a free, read-only crypto safety MCP server and API for AI agents and developers.

- Endpoint: `https://lanovacrypto.com/mcp` (streamable-http, no auth, 8 read-only tools)
- Docs: https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_contributing_docs
- Official MCP Registry: `com.lanovacrypto/lanova`

## Ground rules (non-negotiable)

- **PASS is not safe and is not a buy signal.**
- **NO VERDICT YET / NOT CHECKED means missing data — never a pass.**
- **VETOED is not proof of a rug pull**; it means named checks failed or triggered.
- Never invent market data, verdicts, accuracy numbers, users, or testimonials. Missing data is labeled missing.
- Research data only — not financial advice. LanovaCrypto never holds funds and cannot trade.
- Pricing truth if you touch docs: Pro $10.99/mo (7-day free trial, card upfront), API Builder $39/mo, Business $149/mo, Scale $299/mo, Enterprise $499/mo — monthly only, no yearly. Safe Swap fee 0.50% total. Keyless 240 credits/day, free key 1,000/day.

## How to contribute

1. Open an issue first for anything beyond a typo, using the issue templates.
2. Keep changes small and focused; update `README.md`, `llms-install.md`, and `server.json` together if metadata changes.
3. Do not commit secrets, API keys, wallet keys, or private registry keys — ever.
4. Test install instructions from the README alone in a clean MCP client before proposing them.

## Reporting a wrong verdict

Include the tool name, coin/token (chain + contract/mint address if applicable), the verdict and named reasons you saw, the UTC timestamp, and what evidence you expected. Verdicts change as scans refresh — timestamps matter.

## Examples & showcase

- Working client configs and curl/Python/Node snippets live in [`examples/`](examples/README.md) — improvements there are the easiest first contribution. Test any config you change in a clean client and say which client + version you used.
- Built something with LanovaCrypto? Share it in [Discussions](https://github.com/paulgeller39-cell/lanova-mcp-server/discussions) so other builders can find it. Keep the honesty labels intact in anything you publish: PASS is not a buy signal, and NO VERDICT YET / NOT CHECKED means missing data, never a pass.
