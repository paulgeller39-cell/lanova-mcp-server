# Security Policy

LanovaCrypto's MCP server (`https://lanovacrypto.com/mcp`) is read-only: it cannot trade, sign, or hold funds, and it needs no key for the free tier (240 credits/day keyless; 1,000/day with a free key).

## Reporting a vulnerability

- Preferred: use GitHub's private vulnerability reporting for this repository (Security tab → Report a vulnerability), if enabled.
- Otherwise, open a GitHub issue with only a high-level description — **do not post secrets, API keys, exploit details against live systems, or other users' data in a public issue** — and ask for a private channel.
- Product/docs contact surface: https://lanovacrypto.com/developers/?utm_source=github&utm_medium=repo&utm_campaign=mcp_security_docs

Please include: affected surface (MCP tool, REST endpoint, or this repo), reproduction steps that do not harm other users, and impact. Do not test against other users' keys or accounts.

## Scope notes

- PASS is not safe and not a buy signal; NO VERDICT YET / NOT CHECKED is missing data, never a pass; VETOED is not proof of a rug pull. A verdict you disagree with is a data-quality issue (see CONTRIBUTING.md), not by itself a security vulnerability.
- Never send LanovaCrypto a seed phrase or private key. No legitimate LanovaCrypto flow will ask for one.
