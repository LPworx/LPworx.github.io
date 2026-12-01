/* Red Pencil helper: a tiny Cloudflare Worker that forwards a prompt to Claude.
   Deploy: cd redpencil/worker && npx wrangler deploy
   Then:   npx wrangler secret put ANTHROPIC_API_KEY
   Paste the worker URL into Red Pencil > Settings and backup. */
const ALLOWED = ["https://lpworx.com", "https://www.lpworx.com"];

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
const json = (obj, status, origin) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (req.method !== "POST") return json({ error: "POST only" }, 405, origin);
    if (!ALLOWED.includes(origin)) return json({ error: "origin not allowed" }, 403, origin);

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400, origin); }
    const prompt = String(body.prompt || "").slice(0, 8000);
    if (!prompt) return json({ error: "empty prompt" }, 400, origin);
    const model = body.tier === "quick" ? (env.MODEL_QUICK || "claude-haiku-5-5") : (env.MODEL_SMART || "claude-haiku-5-5");

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: body.tier === "quick" ? 600 : 4000, messages: [{ role: "user", content: prompt }] })
    });
    if (r.status === 429) return json({ error: "rate limited" }, 429, origin);
    if (!r.ok) return json({ error: "upstream " + r.status }, 502, origin);
    const data = await r.json();
    const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    return json({ text }, 200, origin);
  }
};
