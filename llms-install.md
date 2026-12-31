# Install LanovaCrypto MCP Server

Remote endpoint: `https://lanovacrypto.com/mcp`
Transport: streamable HTTP. Free tier needs no API key and no OAuth. Read-only: no trading, no custody, no wallet keys.
Official MCP Registry: `com.lanovacrypto/lanova` v1.1.0, title LanovaCrypto. Docs: https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_llms_install_docs
Quotas: 240 credits/day keyless, 1,000/day with a free key. Monthly pricing only.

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

Verify with `tools/list`. Expect **8** read-only tools: `hot_coins`, `check_coin`, `analyzer_scoreboard`, `scan_summary`, `check_token`, `safety_report`, `batch_check`, `route_check`.

Example `tools/call`: `check_coin` with a token address returns PASS / VETOED / NO VERDICT YET with named reasons and freshness age. PASS is not safe and not a buy signal. Treat NO VERDICT YET / NOT CHECKED as missing data, never as safe. Not financial advice.

Glama connector: [https://glama.ai/mcp/connectors/com.lanovacrypto/lanova](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova) (TDQS overall tier A, scored 2026-12-27).

Docs: [lanovacrypto.com/developers](https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_llms_install_docs_footer)
