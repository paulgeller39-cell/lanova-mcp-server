# Trade setup & signing — user signs, always

Solana: Jupiter quote -> unsigned swap tx -> wallet sign/send.
EVM/cross-chain: LI.FI quote/route -> unsigned tx(s) -> wallet sign/send.
Fee: 0.50% total, itemized before signing (Solana 0.50% Lanova;
LI.FI 0.25% LI.FI + 0.25% Lanova). Show route, price impact, min received,
slippage, quote expiry (~30s, re-quote at signing). Non-custodial: no keys,
no funds, no server-side signing, ever.

Gates: VETOED = setup blocked, why shown, no sign button. NO VERDICT YET =
explicit acknowledgement. STALE scan (>15m) = re-check required before quote.
Paper mode default for journaling; real-money automation/mirror stays off
until strong evidence + explicit founder go + legal review.
