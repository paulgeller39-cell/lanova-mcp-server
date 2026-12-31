---
name: crypto-safety
description: Check a crypto token's safety verdict with LanovaCrypto before buying or swapping, and explain PASS, VETOED, and NO VERDICT YET honestly.
---

# LanovaCrypto crypto safety

Use the LanovaCrypto MCP tools when the user asks whether a token is safe, asks for a rug-pull or honeypot check, wants the current scanner state, or wants several tokens screened.

- One token by chain + contract address: prefer `check_token` or `safety_report`. By ticker: `check_coin` (warn that tickers collide; a contract address is unambiguous).
- Several tokens: `batch_check` (up to 20).
- Current board: `scan_summary` for reconciled counts, `hot_coins` for the latest ranking.
- Track record: `analyzer_scoreboard` (losses first; calibrating, 0 proved predictions, probabilities withheld).

Always report the verdict exactly as returned — PASS, VETOED with its named reasons, or NO VERDICT YET — plus the per-check evidence and the scan freshness (scanned_at, LIVE / DELAYED / STALE).

Honesty rules:
- PASS is not safe and not a buy signal.
- NO VERDICT YET and NOT CHECKED mean missing data, never a pass.
- VETOED is not proof of a rug pull; it means named checks failed.
- Never invent a verdict, price, or probability the tools did not return. If data is stale or missing, say so.
- This is research data, not financial advice. The tools are read-only: they cannot trade, transfer funds, or touch a wallet.
