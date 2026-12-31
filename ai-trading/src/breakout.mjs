// Breakout Spotter: "Hey — this coin right here has all the signs."
// Watches Scanner400 coins for the early signs of a big move and alerts with
// the evidence. Signs, not certainty: most breakouts fail, probability is
// withheld until calibrated, and safety gate comes FIRST — a VETOED coin
// pumping is a trap alert, never a buy alert. Stale feed = no alert.

export function breakoutSigns(coin = {}) {
  const signs = [], risks = [];
  let score = 0;
  const gate = (coin.safety_gate || coin.verdict || "").toLowerCase();
  if (gate === "vetoed") return { ticker: coin.ticker || coin.symbol, score: 0,
    tier: "TRAP_VETOED", signs: [], alert: null, risks: ["VETOED coin moving — that's exit liquidity bait, not a breakout to buy."] };
  if (gate && gate !== "pass") risks.push(`Safety gate ${gate} — not PASS, alert capped at WATCH`);

  // Volume acceleration: last hour vs average hour of the last 24h.
  const volAccel = coin.volH1 && coin.volume24h ? coin.volH1 / (coin.volume24h / 24) : null;
  if (volAccel >= 3) { score += 25; signs.push(`Volume exploding: last hour ${volAccel.toFixed(1)}x the average hour`); }
  else if (volAccel >= 1.8) { score += 16; signs.push(`Volume heating: ${volAccel.toFixed(1)}x average hour`); }
  else if (volAccel != null && volAccel < 0.7) risks.push("Volume fading vs average hour");

  // Buy pressure.
  const buyRatio = coin.buyRatioH1 ?? (coin.txnsH1 ? coin.txnsH1.buys / Math.max(1, coin.txnsH1.buys + coin.txnsH1.sells) : null);
  if (buyRatio >= 0.65 && (coin.txnsH1Total ?? 999) >= 50) { score += 20; signs.push(`Buyers in control: ${Math.round(buyRatio*100)}% buys last hour`); }
  else if (buyRatio >= 0.55) { score += 10; signs.push(`Buy pressure building: ${Math.round(buyRatio*100)}% buys`); }
  else if (buyRatio != null && buyRatio < 0.45) risks.push(`Sellers winning: only ${Math.round(buyRatio*100)}% buys`);

  // Momentum band: moving, not already vertical (vertical = late).
  const h1 = coin.chgH1, h6 = coin.chgH6;
  if (h1 >= 3 && h1 <= 25) { score += 15; signs.push(`Price waking up: +${h1}% last hour`); }
  else if (h1 > 60) risks.push(`Already +${h1}% in an hour — vertical, chasing risk`);
  if (h6 >= 10 && h6 <= 80) { score += 12; signs.push(`Trend building: +${h6}% in 6h, not a one-candle spike`); }
  else if (h6 > 200) risks.push(`+${h6}% in 6h — most of the move may be done`);

  // Liquidity to actually exit, and turnover showing real interest.
  if (coin.liquidity >= 250000) { score += 12; signs.push(`Liquidity $${Math.round(coin.liquidity/1000)}k — room to enter/exit`); }
  else if (coin.liquidity >= 50000) { score += 7; signs.push(`Liquidity $${Math.round(coin.liquidity/1000)}k`); }
  else if (coin.liquidity != null) risks.push(`Thin liquidity $${Math.round(coin.liquidity)} — exit risk`);
  const turnover = coin.volume24h && coin.liquidity ? coin.volume24h / coin.liquidity : null;
  if (turnover >= 1) { score += 8; signs.push(`Turnover ${turnover.toFixed(1)}x liquidity in 24h — real churn`); }

  // Activity + survival.
  if ((coin.txnsH1Total ?? 0) >= 200) { score += 8; signs.push(`${coin.txnsH1Total} trades last hour — crowd arriving`); }
  if (coin.ageHours != null && coin.ageHours < 1) risks.push("Under 1h old — rug/sniper window, signs mean less");
  else if (coin.ageHours >= 24) { score += 5; signs.push(`Survived ${Math.round(coin.ageHours)}h — not a minutes-old launch`); }
  if (gate === "pass") { score += 5; signs.push("Safety gate PASS (core checks checked)"); }

  score = Math.max(0, Math.min(100, Math.round(score)));
  let tier = score >= 70 ? "BREAKOUT_CANDIDATE" : score >= 50 ? "HEATING" : score >= 35 ? "WATCH" : "QUIET";
  if (gate !== "pass" && (tier === "BREAKOUT_CANDIDATE" || tier === "HEATING")) tier = "WATCH";
  return { ticker: coin.ticker || coin.symbol, name: coin.name, chain: coin.chain,
    contract: coin.contract, score, tier, signs, risks,
    scoreLabel: "signs score — NOT a probability, most breakouts fail",
    invalidation: "Volume dies below average, buy ratio flips under 45%, or liquidity drains — signal dead, walk away.",
    alert: tier === "BREAKOUT_CANDIDATE"
      ? `🚨 Hey — ${coin.ticker || coin.symbol} right here has all the signs it's about to go crazy: ${signs.slice(0,3).join(" · ")}. Small size, plan first — signs are not a guarantee.`
      : tier === "HEATING" ? `🔥 ${coin.ticker || coin.symbol} is heating up: ${signs.slice(0,3).join(" · ")}`
      : null };
}

export function breakoutBoard({ coins = [], generatedAt = null, now = new Date(), topN = 5 } = {}) {
  const ageMin = generatedAt ? (now - new Date(generatedAt)) / 60000 : null;
  const stale = ageMin == null || ageMin > 30;
  const seen = new Set();
  const ranked = coins.filter(c => { const k = (c.chain||"") + ":" + (c.contract || c.ticker || c.symbol);
      if (seen.has(k)) return false; seen.add(k); return true; })
    .map(breakoutSigns).sort((a, b) => b.score - a.score);
  return { status: stale ? "NO_ALERT_STALE_FEED" : "LIVE_WATCH",
    headline: stale
      ? `No breakout alert — feed is ${ageMin == null ? "undated" : Math.round(ageMin) + "m old"} (stale). Board below is the last snapshot, not now.`
      : "Breakout watch live — alerts fire only on PASS coins with signs stacking up.",
    feedAgeMinutes: ageMin == null ? null : Math.round(ageMin), generatedAt,
    alerts: stale ? [] : ranked.filter(c => c.alert).slice(0, topN),
    board: ranked.slice(0, topN),
    traps: ranked.filter(c => c.tier === "TRAP_VETOED").slice(0, 3),
    rules: ["Safety gate first: VETOED pumping = trap, never a buy alert",
      "Signs score is not a probability; most breakouts fail",
      "Alert = review now with plan + small size, not chase blindly",
      "Every alert logged + outcome-labelled so the spotter earns its accuracy record"] };
}
