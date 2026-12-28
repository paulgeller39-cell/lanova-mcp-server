# Install Lanova Crypto MCP Server

Add to your MCP client config:

```json
{ "mcpServers": { "lanova": { "url": "https://lanovacrypto.com/mcp" } } }
```

No API key or OAuth needed for the free tier. Verify with tools/list — expect 8 tools: hot_coins, check_coin, analyzer_scoreboard, scan_summary, check_token, safety_report, batch_check, route_check.

Glama connector: https://glama.ai/mcp/connectors/com.lanovacrypto/lanova

Example tools/call: check_coin with a token address returns PASS / VETOED / NO VERDICT YET with named reasons and freshness age. Docs: https://lanovacrypto.com/developers/
