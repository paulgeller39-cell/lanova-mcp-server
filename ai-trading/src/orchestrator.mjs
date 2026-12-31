// The five free Workers AI workers, working as one team.
// Flow: voice(Whisper) -> router(1B) -> memory(BGE-M3) -> evidence(engine,
// 0 neurons) -> brain(8B) or smart(120B) narrates -> validator checks numbers.
// Budget guard + cache: when a slot's free neurons run out, the engine still
// answers from evidence cards. Section never goes dark, bill stays $0.
import { LANOVA_AI_STACK } from "./ai-provider.mjs";
import { teachPlan } from "./teach.mjs";
import { SURFACES } from "./lanova-knowledge.mjs";

export const SLOT = Object.fromEntries(LANOVA_AI_STACK.map(w => [w.slot, w]));

// --- Neuron budget (in-memory per isolate; KV-backed in production) ---
export class NeuronBudget {
  constructor(day = new Date().toISOString().slice(0, 10)) {
    this.day = day; this.spent = Object.fromEntries(LANOVA_AI_STACK.map(w => [w.slot, 0]));
    this.cache = new Map();
  }
  canSpend(slot, est = 35) { return this.spent[slot] + est <= SLOT[slot].budgetNeurons; }
  spend(slot, est = 35) { this.spent[slot] += est; return this.spent[slot]; }
  status() { return LANOVA_AI_STACK.map(w => ({ slot: w.slot, model: w.model,
    budget: w.budgetNeurons, spent: this.spent[w.slot],
    left: w.budgetNeurons - this.spent[w.slot] })); }
}

// --- Router: deterministic keywords first (0 neurons), 1B only if unsure ---
const LANES = [
  ["breakout", /breakout|about to (pump|go|explode)|all the signs|heating up/i],
  ["teach", /teach|learn|how (do|does|to)|what is|explain|good buy/i],
  ["trade", /\b(buy|sell|swap|trade|sign|quote)\b/i],
  ["news", /news|headline|happened|etf|announced/i],
  ["day_trading", /day.?trad|today.*(best|trade)|established.*today/i],
  ["coin", /0x[0-9a-fA-F]{40}|[1-9A-HJ-NP-Za-km-z]{32,44}|\b(coin|token|pass|vetoed|safe|rug)\b/i],
];
export function routeDeterministic(q = "") {
  for (const [lane, re] of LANES) if (re.test(q)) return { lane, via: "keywords", neurons: 0 };
  return { lane: null, via: "needs-router-model", neurons: 0 };
}
export async function routeQuestion(ai, budget, q) {
  const det = routeDeterministic(q);
  if (det.lane) return det;
  if (!ai || !budget.canSpend("router", 5)) return { lane: "teach", via: "fallback-default", neurons: 0 };
  budget.spend("router", 5);
  const r = await ai.run(SLOT.router.model, { messages: [
    { role: "system", content: "Reply with ONE word: coin, news, teach, trade, breakout, day_trading." },
    { role: "user", content: q }] });
  const lane = String(r.response || "teach").trim().toLowerCase();
  return { lane: LANES.some(([l]) => l === lane) ? lane : "teach", via: "llama-1b", neurons: 5 };
}

// --- Memory: BGE-M3 embeddings interface + keyword fallback over Lanova ---
export function memorySearch(q = "", docs = SURFACES, topN = 3) {
  const words = q.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  return docs.map(d => ({ ...d, hits: words.filter(w =>
      `${d.name} ${d.knows || ""} ${(d.keywords||[]).join(" ")}`.toLowerCase().includes(w)).length }))
    .filter(d => d.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, topN);
}
export async function embed(ai, budget, text) {
  if (!ai || !budget.canSpend("memory", 2)) return { vector: null, via: "keyword-fallback" };
  budget.spend("memory", 2);
  const r = await ai.run(SLOT.memory.model, { text: [text] });
  return { vector: r.data?.[0] || null, via: "bge-m3" };
}

// --- Voice: Whisper transcription ---
export async function transcribe(ai, budget, audioBytes) {
  if (!ai || !budget.canSpend("voice", 50)) return { text: null, via: "voice-unavailable-type-instead" };
  budget.spend("voice", 50);
  const r = await ai.run(SLOT.voice.model, { audio: [...new Uint8Array(audioBytes)] });
  return { text: r.text || null, via: "whisper-large-v3-turbo" };
}

// --- Brain/smart narration over evidence ONLY, with number validator ---
export function validateNumbers(answer, evidenceText) {
  const nums = String(answer).match(/\$?[\d,]+(?:\.\d+)?%?/g) || [];
  const bad = nums.filter(n => {
    const clean = n.replace(/[$,%]/g, "");
    return clean.length >= 3 && !evidenceText.replace(/,/g, "").includes(clean.replace(/,/g, ""));
  });
  return { ok: bad.length === 0, invented: bad };
}
const SYSTEM = `You are Lanova Expert, the AI for LanovaCrypto (lanovacrypto.com).
Answer ONLY from the evidence pack. Never invent numbers, prices, contracts,
or probabilities. PASS is not a buy signal. VETOED means do not buy.
NO VERDICT means missing data, never a pass. Probability is withheld
(calibrating). Be plain-English, short, cite Lanova links from evidence.`;

export async function narrate(ai, budget, { question, evidence, lane, pro = false }) {
  const slot = (lane === "day_trading" || evidence?.deep) && pro ? "smart" : "brain";
  const est = slot === "smart" ? 140 : 35;
  const cacheKey = `${lane}:${question.toLowerCase().trim()}:${evidence?.stamp || ""}`;
  if (budget.cache.has(cacheKey)) return { ...budget.cache.get(cacheKey), cached: true, neurons: 0 };
  if (!ai || !budget.canSpend(slot, est)) {
    return { answer: evidence?.card || "Evidence card only — free AI voice budget used up for today, resets midnight UTC.",
      via: "engine-evidence-card", slot, neurons: 0, budgetOut: true };
  }
  budget.spend(slot, est);
  const r = await ai.run(SLOT[slot].model, { messages: [
    { role: "system", content: SYSTEM },
    { role: "user", content: `Question: ${question}\n\nEvidence pack:\n${JSON.stringify(evidence, null, 1).slice(0, 6000)}` }] });
  const answer = String(r.response || "").trim();
  const check = validateNumbers(answer, JSON.stringify(evidence));
  const out = check.ok
    ? { answer, via: SLOT[slot].model, slot, neurons: est, validated: true }
    : { answer: evidence?.card || answer, via: "validator-rejected-invented-numbers",
        slot, neurons: est, validated: false, invented: check.invented };
  budget.cache.set(cacheKey, out);
  return out;
}

// --- The team, end to end ---
export async function askLanova(ai, budget, { question, evidence = {}, pro = false }) {
  const route = await routeQuestion(ai, budget, question);
  const memory = memorySearch(question);
  const teach = route.lane === "teach" ? teachPlan(question) : null;
  const pack = { ...evidence, lane: route.lane, memory,
    teach: teach ? { lesson: teach.lesson?.title, guide: teach.lesson?.url } : undefined,
    card: evidence.card || `Lanova ${route.lane} evidence — see links. ${memory.map(m => m.url || "").join(" ")}` };
  const reply = await narrate(ai, budget, { question, evidence: pack, lane: route.lane, pro });
  return { lane: route.lane, routedVia: route.via, memory: memory.map(m => m.name),
    ...reply, budget: budget.status() };
}
