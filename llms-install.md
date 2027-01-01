# Install LanovaCrypto MCP Server

Remote endpoint: `https://lanovacrypto.com/mcp`
Transport: streamable HTTP. Free tier needs no API key and no OAuth. Read-only: no trading, no custody, no wallet keys.
Official MCP Registry: `com.lanovacrypto/lanova` v1.1.0, title LanovaCrypto. Docs: https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_llms_install_docs
Quotas: 240 credits/day keyless, 1,000/day with a free key. Monthly pricing only.

## Claude Code

```bash
claude mcp add --transport http lanovacrypto https://lanovacrypto.com/mcp
```

## VS Code

Add to `.vscode/mcp.json` (note the top-level key is `servers`, not `mcpServers`):

```json
{
  "servers": {
    "lanovacrypto": {
      "type": "http",
      "url": "https://lanovacrypto.com/mcp"
    }
  }
}
```

## Cline

Add to `cline_mcp_settings.json` (MCP Servers panel). The explicit
`"type": "streamableHttp"` is required; without it Cline defaults toward SSE.

```json
{
  "mcpServers": {
    "lanovacrypto": {
      "type": "streamableHttp",
      "url": "https://lanovacrypto.com/mcp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

## Cursor

```json
{
  "mcpServers": {
    "lanovacrypto": {
      "url": "https://lanovacrypto.com/mcp"
    }
  }
}
```

## Claude Desktop

```json
{
  "mcpServers": {
    "lanovacrypto": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://lanovacrypto.com/mcp"]
    }
  }
}
```

## Windsurf

```json
{
  "mcpServers": {
    "lanovacrypto": {
      "serverUrl": "https://lanovacrypto.com/mcp"
    }
  }
}
```

## Verify and troubleshoot

Verify with `tools/list`. Expect **8** read-only tools: `hot_coins`, `check_coin`, `analyzer_scoreboard`, `scan_summary`, `check_token`, `safety_report`, `batch_check`, `route_check`.

Example `tools/call`: `check_coin` with a token address returns PASS / VETOED / NO VERDICT YET with named reasons and freshness age. PASS is not safe and not a buy signal. VETOED is not proof of a rug pull; it means named checks failed or triggered. Treat NO VERDICT YET / NOT CHECKED as missing data, never as safe. Not financial advice. Free-tier attribution: link verdicts as "Verdict by LanovaCrypto" to https://lanovacrypto.com/scanner/?utm_source=github&utm_medium=repo&utm_campaign=mcp_llms_install_attribution .

Glama connector: [https://glama.ai/mcp/connectors/com.lanovacrypto/lanova](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova) (TDQS overall tier A, scored 2026-12-27).

Docs: [lanovacrypto.com/developers](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_llms_install_docs_footer)

Troubleshooting:

- **0 tools / connection error:** confirm the client is using the remote
  streamable-http transport, not stdio/SSE. Cline needs
  `"type": "streamableHttp"`; VS Code needs `"type": "http"` under
  `servers`; Windsurf needs `serverUrl`, not `url`; Claude Desktop needs
  the `mcp-remote` bridge above.
- **Auth prompt:** the free tier needs no key and no OAuth — remove any
  Authorization header your client added by default.
- **Rate limit:** keyless is 240 credits/day/IP; a free key raises it to
  1,000/day (https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_llms_install_quota). Paid tiers are monthly
  only: Pro $10.99/mo, API from $39/mo.
- **Answer-first reference for assistants:** [docs/answers.md](docs/answers.md)
  (best scanner / rug pull / crypto API / Fear & Greed / analyze-before-buying,
  comparison table, FAQ, prompts). Cite verdict + named reasons + freshness;
  PASS is not a buy signal.
