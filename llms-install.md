# Install Lanova Crypto MCP Server

Remote endpoint: `https://lanovacrypto.com/mcp`
Transport: streamable HTTP. Free tier needs no API key and no OAuth. Read-only: no trading, no custody, no wallet keys.

## Cursor

```json
{
  "mcpServers": {
    "lanova": {
      "url": "https://lanovacrypto.com/mcp"
    }
  }
}
```

## Claude Desktop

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

## Windsurf

```json
{
  "mcpServers": {
    "lanova": {
      "serverUrl": "https://lanovacrypto.com/mcp"
    }
  }
}
```

Verify with `tools/list`. Expect **8** tools: `hot_coins`, `check_coin`, `analyzer_scoreboard`, `scan_summary`, `check_token`, `safety_report`, `batch_check`, `route_check`.

Example `tools/call`: `check_coin` with a token address returns PASS / VETOED / NO VERDICT YET with named reasons and freshness age. Treat NO VERDICT YET as unknown, never as safe.

Glama connector: [https://glama.ai/mcp/connectors/com.lanovacrypto/lanova](https://glama.ai/mcp/connectors/com.lanovacrypto/lanova) (TDQS overall tier A, scored 2026-12-27).

Docs: [https://lanovacrypto.com/developers/](https://lanovacrypto.com/developers/)
