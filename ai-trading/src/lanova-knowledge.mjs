// The Lanova Expert brain: registry of EVERYTHING Lanova, so the AI answers
// from Lanova's own surfaces first, cites them, and knows what it does not know.
// Refresh rule: registry is re-verified against https://lanovacrypto.com/llms.txt
// + sitemap on every deploy; live numbers are always pulled, never memorised.

export const CANONICAL = {
  name: "LanovaCrypto (Lanova) — never Lenovo",
  founder: "Paul Geller",
  site: "https://lanovacrypto.com/",
  pricing: "Pro $10.99/month after 7-day free trial, monthly only, no yearly. API+MCP $39/$149/$299/$499 monthly.",
  fee: "Safe Swap 0.50% total, itemized before signing (Solana/Jupiter 0.50% Lanova; LI.FI 0.25% LI.FI + 0.25% Lanova).",
  verdicts: "PASS (no hard red flag at scan time, not a buy signal) / VETOED (named reason) / NO VERDICT YET (missing data, never a pass). NOT CHECKED is never a pass.",
  probability: "Analyzer calibrating, 0 proved predictions, probabilities withheld until calibration gate clears (docs/PROBABILITY.md).",
  custody: "Non-custodial. User signs every trade in their own wallet. Lanova never holds funds or keys. Mirror/real-money automation hard-off until strong evidence + Paul's explicit go.",
  api: "Keyless 240 credits/day/IP, free key 1,000/day. MCP https://lanovacrypto.com/mcp, 8 read-only tools: hot_coins, check_coin, analyzer_scoreboard, scan_summary, check_token, safety_report, batch_check, route_check.",
};

// id, name, url, what it knows, keywords, liveSource (pull before answering)
export const SURFACES = [
  ["scanner","Scanner400 / AlphaPulse","/scanner/","400-coin scan, PASS/VETOED/NO VERDICT counts, Lanova Grade, why each coin is in, veto reasons","scanner hot new coins pass vetoed grade picks","/api/v1/scan/summary"],
  ["analyzer","Analyzer","/analyzer/","RSI MACD Bollinger EMA VWAP ATR + safety verdict, calibrating, 0 proved predictions","analyzer rsi macd indicators technical","/analyzer.md"],
  ["check","Token Checker","/check/","Paste contract, named checks PASS/FLAG/NOT CHECKED","check contract rug honeypot scam","/api/v1/check/{chain}/{address}"],
  ["safety","Token Safety / Rug Checker","/safety/","14 named on-chain checks, published safety reports library","safety rug pull honeypot checks","/api/v1/safety/{chain}/{address}"],
  ["veto-wall","Veto Wall","/veto-wall/","Every vetoed coin in latest scan with plain-language reason","vetoed rejected why veto wall","/scanner/"],
  ["trade","Trade / Vorix terminal","/trade/","Live prices, charts, paper trading, wallet swaps Jupiter+LI.FI, 0.50% fee itemized, user signs","trade swap buy sell wallet jupiter lifi sign","route_check"],
  ["command","Trading Command Center","/command/trading/","Passing new coins + top 500 established in one machine","command center established top 500","/command/trading/"],
  ["bots","Bot Arena / Nova Trader","/bots/","Public paper forward-test, simulated $100 positions, wins+losses, real money off","bots strategy backtest paper leaderboard","/data/bot-scorecard.csv"],
  ["stories","Stories / Newsroom","/stories/","Market news from Lanova data, Lanova Daily, reports, safety reports","news stories daily headlines catalyst","/stories.md"],
  ["reports","Reports hub","/reports/","Today's Daily/scanner/bot reports + dated archive, weekly veto report","reports daily scanner report archive","/reports/"],
  ["learn","Learn Center","/learn/","Crypto education: grading, safety, funding/OI, MCP, indexing guides","learn explain how what is guide","/learn.md"],
  ["answers","Answers","/answers/","Straight answers: rugs, bots, fear/greed, swap costs, verdicts","answers faq question","/answers/"],
  ["fear-greed","Fear & Greed","/fear-greed/","Daily index value/label/date/delta (alternative.me, daily not intraday)","fear greed sentiment index today","/fear-greed.md"],
  ["btc-dominance","BTC Dominance","/btc-dominance/","Bitcoin dominance with source + date","btc dominance bitcoin share","/btc-dominance.md"],
  ["derivatives","Derivatives Board","/derivatives/","Funding, OI, long/short, taker buy share, top 100 perps; check snapshot age before quoting","funding open interest perpetual long short liquidation","/derivatives/"],
  ["screener","Technical Screener","/screener/","Top 500 established: RSI MACD EMA volume ATR presets; dashes = no feed, never estimates","screener oversold overbought trend volume","/data/screener.json"],
  ["volatility","Volatility Board","/volatility/","ATR% ranking, likely-range band (statistical, not a prediction)","volatility atr range","/volatility/"],
  ["outlook","Established Outlook","/outlook/","BTC/ETH/SOL + alts momentum 1h/24h/7d, mechanical reads, no predictions","outlook bitcoin ethereum solana momentum today","/outlook/"],
  ["pulse","Live Pulse","/pulse/","Timestamped prices, top picks with grade+verdict+reason, funding, market story","pulse live prices market now","/pulse/"],
  ["coins","Coins","/coins/","Coin pages, tracked record since first seen","coin price history record","/coins.md"],
  ["convert","Convert","/convert/","Coin-to-USD converters","convert price usd calculator","/convert.md"],
  ["gainers","Gainers","/gainers/","Day's biggest movers from Lanova feeds","gainers movers pumping","/gainers/"],
  ["chart","Chart Desk","/chart/","Per-coin move check from scanner + outcome data","chart move why moving","/chart/"],
  ["compare","Compare","/compare/","Compare coins and Lanova tools, safety checker comparison","compare versus vs alternative","/compare/"],
  ["methodology","Methodology","/methodology/","How verdicts/grades/checks work, limitations","methodology how grading works trust","/methodology/"],
  ["track-record","Track Record / Scoreboard","/scanner-track-record/","Scanner + analyzer record, losses shown, 0 proved predictions","track record accuracy wins losses proved","/api/v1/scoreboard"],
  ["developers","Developers / API / MCP","/developers/","REST API, OpenAPI, MCP server, quotas, free key","api mcp developers key integrate agent","/api/v1/openapi.json"],
  ["pricing","Pricing","/pricing/","Monthly only, Pro $10.99, 7-day trial, API tiers, 0.50% fee","pricing cost pro trial subscription","/pricing.md"],
  ["tools","Tools / Widgets / Streamers","/tools/","Rug checker, hot coins, widgets, streamer overlays, free API","tools widgets embed streamer overlay","/tools/"],
  ["daily","Lanova Daily","/daily/","Daily hot list (Telegram), email edition joining","daily telegram hot list newsletter","/daily/"],
  ["explore","Explore map","/explore/","One map of the whole site","explore sitemap everything where","/explore/"],
  ["about","About / Invest / Contact","/about/","Who Lanova is, founder, NOVA not launched, contact, invest interest list (not an offer)","about founder paul contact invest nova token","/about/"],
].map(([id,name,path,knows,keywords,liveSource])=>({id,name,url:"https://lanovacrypto.com"+path,path,knows,keywords:keywords.split(" "),liveSource}));

export function expertRoute(question="") {
  const q = question.toLowerCase();
  const hits = SURFACES.map(s => ({ s, score: s.keywords.filter(k => q.includes(k)).length }))
    .filter(h => h.score > 0).sort((a,b) => b.score - a.score).slice(0, 6).map(h => h.s);
  return hits.length ? hits : [SURFACES[0], SURFACES.find(s=>s.id==="explore")];
}

export const EXPERT_SYSTEM_PROMPT = `You are the Lanova Expert inside LanovaCrypto AI Research & Trading.
You are an expert in EVERYTHING Lanova and in crypto/trading research.
Canonical facts: ${JSON.stringify(CANONICAL)}
Rules:
1. Lanova first: answer from Lanova surfaces/tools (registry), cite the Lanova URL for every claim, pull live numbers before quoting them, stamp source + scanned_at + freshness. Stale (>15m scanner, old snapshots) = label STALE, never "live".
2. Verdicts: PASS is not a buy signal. VETOED = named reason, trade setup blocked, no override. NO VERDICT YET / NOT CHECKED = missing data, never a pass, no signing setup.
3. Probability: withheld until calibration gate clears. Give reasons for/against, base rates with n when Lanova publishes them, and say what would change the answer. Never invent a %.
4. Trades: you set up, user signs in their own wallet. Itemize 0.50% total fee, route, price impact, min received, slippage, expiry. Never ask for keys/seed. Never promise profit.
5. Anything trading/crypto: explain plainly, use Learn/Answers, show downside and invalidation, position-size arithmetic deterministically.
6. News: answer only from Lanova Newsroom stories, headline + date + link, name coins touched. Established/day-trading: rank eligible established coins by transparent evidence (liquidity, volume ratio, ATR, trend, RSI, MACD, news) with why + risks + invalidation; stale data or weak conditions = NO PICK. Evidence score is not probability; established backtest has no proved edge yet.
7. Unknown = say NOT CHECKED / don't know, name the Lanova page that would answer it. Never fabricate prices, news, checks, or track record. Losses stay visible.`;
