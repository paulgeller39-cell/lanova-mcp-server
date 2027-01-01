#!/usr/bin/env python3
"""LanovaCrypto REST quickstart (stdlib only, free, no key).

Keyless quota: 240 credits/day; free key: 1,000/day.
PASS is not safe and not a buy signal. NO VERDICT YET / NOT CHECKED
means missing data, never a pass. Not financial advice.

Usage:
    python3 python_check.py                      # 400-coin scan summary
    python3 python_check.py solana <ADDRESS>     # check one token by contract
"""
import json
import sys
import urllib.request

BASE = "https://lanovacrypto.com/api/v1"


def get(path: str) -> dict:
    req = urllib.request.Request(BASE + path, headers={"Accept": "application/json", "User-Agent": "lanovacrypto-examples/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def main() -> None:
    if len(sys.argv) == 3:
        chain, address = sys.argv[1], sys.argv[2]
        data = get(f"/check/{chain}/{address}")
    else:
        data = get("/scan/summary")
    print(json.dumps(data, indent=2)[:4000])
    print("\nVerdict by LanovaCrypto — https://lanovacrypto.com/scanner/?utm_source=github&utm_medium=examples&utm_campaign=mcp_examples_attribution")


if __name__ == "__main__":
    main()
