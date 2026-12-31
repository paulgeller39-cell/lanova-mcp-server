// Which AI powers Lanova Expert? Hybrid, cheapest-first, quality fallback.
// Key insight: the deterministic engine does verdicts/numbers/gates; the LLM
// only narrates an evidence pack in plain English. So a cheap fast model is
// enough for 90% of answers, and we pay for a smarter brain only on hard
// research/teaching. Prices checked 2026-12-31 (per 1M tokens in/out).

export const AI_OPTIONS = [
  { id: "workers-llama-8b", provider: "Cloudflare Workers AI", model: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    inPerM: 0.045, outPerM: 0.384, role: "DEFAULT — everyday answers, teach, explain verdict",
    why: "Already on Cloudflare (no new vendor/key), 10,000 free neurons/day, edge-fast, cheapest at scale" },
  { id: "workers-gpt-oss-120b", provider: "Cloudflare Workers AI", model: "@cf/openai/gpt-oss-120b",
    inPerM: 0.35, outPerM: 0.75, role: "SMART — deep research, day-trading reasoning",
    why: "Big-model reasoning still inside Cloudflare, no external API key" },
  { id: "claude-haiku", provider: "Anthropic", model: "claude-haiku-5.5",
    inPerM: 0.10, outPerM: 0.50, role: "QUALITY FALLBACK — best writing/teaching, hard questions",
    why: "Excellent instruction-following + honesty; needs Anthropic API key + billing" },
  { id: "gpt-luna", provider: "OpenAI", model: "gpt-6-luna",
    inPerM: 0.10, outPerM: 0.50, role: "ALTERNATE FALLBACK — same price tier as Haiku",
    why: "Strong tool use; needs OpenAI API key + billing" },
  { id: "workers-llama-70b", provider: "Cloudflare Workers AI", model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    inPerM: 0.293, outPerM: 2.253, role: "NOT RECOMMENDED as default — output price too high vs gpt-oss-120b",
    why: "Good model, bad value for narration" },
];

export function costPerAnswer(option, inTokens = 3000, outTokens = 600) {
  return (inTokens * option.inPerM + outTokens * option.outPerM) / 1e6;
}

export function routeModel(task = "explain") {
  // task: explain | teach | research | day_trading | breakout_alert | classify
  if (["research", "day_trading"].includes(task)) return AI_OPTIONS[1]; // gpt-oss-120b
  return AI_OPTIONS[0]; // llama-8b default; breakout alerts are templated, no LLM needed
}

export const AI_PLAN = {
  recommendation: "Start 100% on Cloudflare Workers AI — Llama 3.1 8B for everyday, gpt-oss-120b for deep research. Add Claude Haiku 5.5 later only if answer quality needs it.",
  why: ["Lanova already runs on Cloudflare — no new account, key, or bill to manage",
    "10,000 free neurons/day covers launch traffic; after that ~$0.0004 per answer",
    "Engine does the truth (verdicts, numbers, gates); AI only explains — cheap model can't invent a verdict",
    "Swap models by config, not rewrite: provider abstraction + fallback chain"],
  costExamples: AI_OPTIONS.slice(0, 4).map(o => ({
    id: o.id, perAnswer: `$${costPerAnswer(o).toFixed(5)}`,
    per10kAnswers: `$${(costPerAnswer(o) * 10000).toFixed(2)}` })),
  guardrails: ["Evidence-pack-only narration + number/citation validator after generation",
    "Daily spend cap + kill switch; free tier first, Pro gets more questions",
    "Rate limit per IP/account; breakout alerts templated (no LLM cost)",
    "Never send wallet keys/seeds to any model; user questions only"],
  needsFromPaul: "Nothing to start (Workers AI rides the Cloudflare account). Claude/OpenAI fallback later = one API key via secure card + small prepaid balance.",
};

// FREE Workers AI lineup (checked 2026-12-31): every Cloudflare account gets
// 10,000 neurons/day free, shared across models, resets 00:00 UTC. On Workers
// Free that's a hard cap (upgrade to Paid to go beyond); no card needed.
export const FREE_NEURONS_PER_DAY = 10000;
export const FREE_WORKERS_AI = [
  { model: "@cf/meta/llama-3.1-8b-instruct-fp8-fast", job: "DEFAULT brain — explain/teach/answer",
    neuronsPerMIn: 4119, neuronsPerMOut: 34868 },
  { model: "@cf/openai/gpt-oss-120b", job: "SMART brain — deep research/day-trading (use sparingly)",
    neuronsPerMIn: 31818, neuronsPerMOut: 68182 },
  { model: "@cf/openai/gpt-oss-20b", job: "Mid brain — research backup", neuronsPerMIn: 18182, neuronsPerMOut: 27273 },
  { model: "@cf/meta/llama-3.2-3b-instruct", job: "Fast helper — classify/route/short answers",
    neuronsPerMIn: 4625, neuronsPerMOut: 30475 },
  { model: "@cf/meta/llama-3.2-1b-instruct", job: "Cheapest — intent routing, tagging", neuronsPerMIn: 2457, neuronsPerMOut: 18252 },
  { model: "@cf/meta/llama-4-scout-17b-16e-instruct", job: "Vision+chat — chart/screenshot questions", neuronsPerMIn: 24545, neuronsPerMOut: 77273 },
  { model: "@cf/baai/bge-m3", job: "Embeddings — search Lanova Learn/news by meaning", neuronsPerMIn: 1091, neuronsPerMOut: 0 },
  { model: "@cf/openai/whisper-large-v3-turbo", job: "Speech-to-text — voice questions", neuronsPerMIn: null, neuronsPerMOut: null },
  { model: "@cf/black-forest-labs/flux-1-schnell", job: "Images — social post pictures", neuronsPerMIn: null, neuronsPerMOut: null },
];
export function freeAnswersPerDay(m, inTokens = 3000, outTokens = 600) {
  if (m.neuronsPerMIn == null) return null;
  const per = (inTokens * m.neuronsPerMIn + outTokens * m.neuronsPerMOut) / 1e6;
  return Math.floor(FREE_NEURONS_PER_DAY / per);
}
// Plus free Cloudflare Workers themselves (the runners): cron jobs for the
// breakout spotter/freezer/alerts, KV/D1/R2 free tiers — already in use.
