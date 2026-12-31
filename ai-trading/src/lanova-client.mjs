// Read-only client for LanovaCrypto's public API. Keyless: 240 credits/day/IP.
// Free key (1,000/day): https://lanovacrypto.com/developers/
const BASE = "https://lanovacrypto.com/api/v1";
async function get(path, key) {
  const r = await fetch(BASE + path, { headers: key ? { "X-Lanova-Key": key } : {} });
  if (!r.ok) throw new Error(`Lanova API ${r.status} on ${path}`);
  return r.json();
}
export const scanSummary = (key) => get("/scan/summary", key);
export const checkToken = (chain, address, key) =>
  get(`/check/${encodeURIComponent(chain)}/${encodeURIComponent(address)}`, key);
export const safetyReport = (chain, address, key) =>
  get(`/safety/${encodeURIComponent(chain)}/${encodeURIComponent(address)}`, key);
export const health = (key) => get("/health", key);
