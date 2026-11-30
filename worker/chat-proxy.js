// Cloudflare Worker: a small relay between the website and OpenRouter.
// The OpenRouter key lives only here (as a Cloudflare secret), never in the website's code.
//  - Only the allowed website origins may call it (CORS + Origin check).
//  - The system prompt is fixed on the server, so the relay can only answer questions about Swetha,
//    it can't be used as a general-purpose free AI endpoint.
//  - Message size and history are limited, and there is a simple per-IP rate limit.
import KNOWLEDGE from "./knowledge.js";

const DEFAULT_MODELS = ["openrouter/free", "google/gemma-4-31b-it:free", "nvidia/nemotron-3.5-lightning:free", "google/gemma-4-26b-a4b-it:free", "nvidia/nemotron-3-ultra-550b-a55b:free"];
const SYSTEM = KNOWLEDGE; // rules + facts, generated from the website data (see scripts/build-worker-knowledge.js)

// Per-isolate limiter: a speed bump, not a guarantee. For real limits add a Cloudflare rate-limiting rule.
const hits = new Map();
const LIMIT = 20, WINDOW_MS = 10 * 60 * 1000;
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

// Contact form: forwards a visitor's message to the owner's inbox through Resend (key stored as a Worker secret).
const contactHits = new Map();
function contactLimited(ip) {
  const now = Date.now();
  const recent = (contactHits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  contactHits.set(ip, recent);
  if (contactHits.size > 5000) contactHits.clear();
  return recent.length > 4; // 4 messages per IP per hour
}
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
async function handleContact(request, env, cors) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json({ error: "Contact form is not configured" }, 500, cors);
  if (contactLimited(request.headers.get("CF-Connecting-IP") || "unknown")) return json({ error: "Too many messages, try again later" }, 429, cors);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, cors); }
  if (body.website) return json({ ok: true }, 200, cors); // honeypot: bots fill this in, people never see it
  const email = String(body.email || "").trim().slice(0, 200);
  const message = String(body.message || "").trim().slice(0, 3000);
  const subject = String(body.subject || "").replace(/[\r\n]+/g, " ").trim().slice(0, 120) || "New message";
  if (!EMAIL_RE.test(email)) return json({ error: "Please enter a valid email" }, 400, cors);
  if (message.length < 3) return json({ error: "Please write a message" }, 400, cors);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Portfolio <onboarding@resend.dev>",
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `[Portfolio] ${subject}`,
      tags: [{ name: "source", value: "portfolio-contact" }],
      text: `Subject: ${subject}\nFrom: ${email}\n(Reply to this email to answer them directly.)\n\n${message}`,
    }),
  });
  if (!r.ok) { console.log("resend error", r.status, (await r.text()).slice(0, 300)); return json({ error: "Could not send right now" }, 502, cors); }
  return json({ ok: true }, 200, cors);
}

const json = (obj, status, headers) => new Response(JSON.stringify(obj), { status, headers: { ...headers, "Content-Type": "application/json" } });

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ok ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };

    if (request.method === "OPTIONS") return new Response(null, { status: ok ? 204 : 403, headers: cors });
    if (request.method !== "POST") return json({ error: "POST only" }, 405, cors);
    if (!ok) return json({ error: "Origin not allowed" }, 403, cors);
    if (new URL(request.url).pathname === "/contact") return handleContact(request, env, cors);
    if (!env.OPENROUTER_API_KEY) return json({ error: "Relay is not configured" }, 500, cors);
    if (limited(request.headers.get("CF-Connecting-IP") || "unknown")) return json({ error: "Too many requests, try again later" }, 429, cors);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, cors); }
    const message = String(body.message || "").trim().slice(0, 500);
    if (!message) return json({ error: "Empty message" }, 400, cors);
    const history = (Array.isArray(body.history) ? body.history : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }));

    const models = (env.MODELS || "").split(",").map((s) => s.trim()).filter(Boolean);
    for (const model of models.length ? models : DEFAULT_MODELS) {
      try {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY}`, "HTTP-Referer": origin, "X-Title": "Swetha Saseendran's Portfolio", "Content-Type": "application/json" },
          body: JSON.stringify({ model, messages: [{ role: "system", content: SYSTEM }, ...history, { role: "user", content: message }], max_tokens: 400, temperature: 0.4 }),
        });
        if (!r.ok) continue; // try the next model
        const data = await r.json();
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) return json({ reply }, 200, cors);
      } catch { /* try the next model */ }
    }
    return json({ error: "No model available right now" }, 502, cors);
  },
};
