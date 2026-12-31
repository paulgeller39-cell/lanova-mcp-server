#!/usr/bin/env bash
# LanovaCrypto quickstart — free, no key. PASS is not a buy signal;
# NO VERDICT YET / NOT CHECKED means missing data, never a pass.
set -euo pipefail

# 1) MCP: latest 400-coin scan summary (8 read-only tools at this endpoint)
curl -s -X POST https://lanovacrypto.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"scan_summary","arguments":{}}}'
echo

# 2) REST: same summary as plain JSON (keyless 240 credits/day)
curl -s https://lanovacrypto.com/api/v1/scan/summary
echo

# 3) REST: check one token by contract/mint address (never by ticker).
#    Usage: TOKEN=<address> CHAIN=solana ./curl.sh   (CHAIN defaults to solana)
if [ -n "${TOKEN:-}" ]; then
  curl -s "https://lanovacrypto.com/api/v1/check/${CHAIN:-solana}/${TOKEN}"
  echo
fi
