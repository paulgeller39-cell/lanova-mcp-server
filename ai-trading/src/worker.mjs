// Cloudflare Worker API for /ai-trading/ (shadow first: deploy with no
// production route, verify, then attach lanovacrypto.com/ai-trading/*).
// POST /api/research   {question}                 -> tool plan + live scan summary
// POST /api/decision   {chain,address,trade?}     -> verdict why + probability + setup
// POST /api/trade-setup {..trade, verdict}        -> blocked / ack / ready-to-quote
// The LLM layer (Workers AI / provider) narrates ONLY over evidence returned
// here, with source + scanned_at. It never invents a probability or a quote.
import { decisionCard, researchPlan, buildTradeSetup } from "./engine.mjs";
import { scanSummary, checkToken } from "./lanova-client.mjs";
import { dayTradingBoard, newsPlan } from "./day-trading.mjs";
import { lifiQuote, lifiPrepare, lifiStatus } from "./lifi.mjs";
import { routeQuote, routePrepare } from "./router.mjs";
import { teachPlan } from "./teach.mjs";
import { breakoutBoard } from "./breakout.mjs";
import { askLanova, transcribe, NeuronBudget } from "./orchestrator.mjs";
import { watchlistReport, portfolioReport, compareCoins, dailyBriefing } from "./features.mjs";
const budget = new NeuronBudget(); // KV-backed in production

const json = (o, s = 200) => new Response(JSON.stringify(o, null, 2),
  { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method !== "POST") return json({ ok: true, service: "lanova-ai-trading",
      endpoints: ["/api/research", "/api/decision", "/api/trade-setup", "/api/day-trading", "/api/news", "/api/lifi-quote", "/api/lifi-prepare", "/api/lifi-status"] });
    const body = await req.json().catch(() => ({}));
    try {
      if (url.pathname.endsWith("/api/research")) {
        const plan = researchPlan(body.question || "");
        return json({ plan, scan: await scanSummary(env?.LANOVA_API_KEY) });
      }
      if (url.pathname.endsWith("/api/decision")) {
        const check = await checkToken(body.chain || "solana", body.address, env?.LANOVA_API_KEY);
        // cohort comes from the labelled-outcome store (D1) once wired; until
        // then n=0 and probability is honestly withheld.
        return json(decisionCard({ check, cohort: body.cohort || { n: 0, wins: 0 }, trade: body.trade }));
      }
      if (url.pathname.endsWith("/api/trade-setup")) return json(buildTradeSetup(body));
      if (url.pathname.endsWith("/api/news")) return json(newsPlan(body.question || ""));
      if (url.pathname.endsWith("/api/day-trading")) {
        const d = await (await fetch("https://lanovacrypto.com/data/screener.json")).json();
        return json(dayTradingBoard({ coins: d.coins, generatedAt: d.generated_at, news: body.news || [] }));
      }
      if (url.pathname.endsWith("/api/lifi-quote")) return json(await lifiQuote(body));
      if (url.pathname.endsWith("/api/lifi-prepare")) return json(await lifiPrepare(body));
      if (url.pathname.endsWith("/api/lifi-status")) return json(await lifiStatus(body));
      if (url.pathname.endsWith("/api/route-quote")) return json(await routeQuote(body));
      if (url.pathname.endsWith("/api/route-prepare")) return json(await routePrepare(body));
      if (url.pathname.endsWith("/api/teach")) return json(teachPlan(body.topic || body.question || "", { level: body.level }));
      if (url.pathname.endsWith("/api/breakout")) {
        const d = await (await fetch("https://lanovacrypto.com/api/scanner-picks.json")).json();
        return json(breakoutBoard({ coins: [...(d.picks || []), ...(d.signals || [])], generatedAt: d.generated_at }));
      }
      if (url.pathname.endsWith("/api/ask")) {
        const scan = await scanSummary(env?.LANOVA_API_KEY).catch(() => null);
        return json(await askLanova(env?.AI, budget, { question: body.question || "",
          pro: !!body.pro, evidence: { scan, stamp: scan?.scanned_at,
            card: scan ? `Scanner400: ${scan.pass} PASS, ${scan.vetoed} VETOED, ${scan.no_verdict_yet} NO VERDICT of ${scan.scanned} (${scan.freshness}, ${scan.scanned_at}). PASS is not a buy signal.` : "Scan unavailable." } }));
      }
      if (url.pathname.endsWith("/api/voice")) {
        const audio = await req.arrayBuffer().catch(() => null);
        return json(audio ? await transcribe(env?.AI, budget, audio) : { text: null });
      }
      if (url.pathname.endsWith("/api/ai-status")) return json({ budget: budget.status(), cost: "$0 free tier" });
      if (url.pathname.endsWith("/api/watchlist")) return json(watchlistReport(body.items || [], body.checks || {}));
      if (url.pathname.endsWith("/api/portfolio")) return json(portfolioReport(body.holdings || [], body.checks || {}));
      if (url.pathname.endsWith("/api/compare")) return json(compareCoins(body.a || {}, body.b || {}));
      if (url.pathname.endsWith("/api/briefing")) {
        const scan = await scanSummary(env?.LANOVA_API_KEY).catch(() => null);
        return json(dailyBriefing({ scan, breakout: body.breakout, dayTrading: body.dayTrading, news: body.news || [], fearGreed: body.fearGreed }));
      }
      return json({ error: "not found" }, 404);
    } catch (e) { return json({ error: String(e.message || e) }, 502); }
  },
};
