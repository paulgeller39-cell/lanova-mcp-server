#!/usr/bin/env node
// LanovaCrypto REST quickstart (Node 18+, free, no key).
// Keyless quota: 240 credits/day; free key: 1,000/day.
// PASS is not safe and not a buy signal. NO VERDICT YET / NOT CHECKED
// means missing data, never a pass. Not financial advice.
//
// Usage:
//   node node_check.mjs                    // 400-coin scan summary
//   node node_check.mjs solana <ADDRESS>   // check one token by contract

const BASE = "https://lanovacrypto.com/api/v1";
const [chain, address] = process.argv.slice(2);
const path = chain && address ? `/check/${chain}/${address}` : "/scan/summary";

const res = await fetch(BASE + path, { headers: { Accept: "application/json", "User-Agent": "lanovacrypto-examples/1.0" } });
if (!res.ok) throw new Error(`LanovaCrypto API ${res.status}`);
const data = await res.json();
console.log(JSON.stringify(data, null, 2).slice(0, 4000));
console.log("\nVerdict by LanovaCrypto — https://lanovacrypto.com/scanner/?utm_source=github&utm_medium=examples&utm_campaign=mcp_examples_attribution");
