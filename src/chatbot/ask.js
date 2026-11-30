// One place to ask the portfolio assistant a question (used by the voice guide).
// Known questions get the exact built-in answer; open-ended ones go to the AI relay when it is configured.
import { answer as localAnswer } from "./engine";

export async function askPortfolio(query, history = []) {
  const local = localAnswer(query);
  const long = query.trim().split(/\s+/).length > 5;
  const useLocal = !local.unsure && !(local.generic && long);
  const url = process.env.REACT_APP_CHAT_PROXY_URL;
  if (!useLocal && url) {
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: query, history: history.slice(-6) }) });
      if (r.ok) {
        const d = await r.json();
        if (d.reply) return { text: d.reply, nav: local.nav || null, source: "ai" };
      }
    } catch (e) { /* fall back to the built-in answer */ }
  }
  return { text: local.text, nav: local.nav || null, source: "builtin" };
}
