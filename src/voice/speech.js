// Helpers for speaking text aloud with the browser's built-in voices.

// Turn chat-style text into something that sounds natural when read aloud.
// `cloud` = the text goes to a neural voice, which reads "AI" and "APIs" correctly on its own; browser voices need the letters spelled out.
export function toSpeech(text, cloud = false) {
  return text
    .replace(/https?:\/\/\S+/g, "the link is in the chat")
    .replace(/mailto:\S+/g, "")
    .replace(/[*_`#>]/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/mAP@([\d.]+)/g, "mAP at $1")
    .replace(/(\d+)\s*[×x]\b/g, "$1 times")
    .replace(/(\d)\s*%/g, "$1 percent")
    .replace(/\+(\d)/g, "plus $1")
    .replace(/&/g, " and ")
    .replace(/\bAIs?\b/g, (m) => (cloud ? m : m === "AIs" ? "A I s" : "A I"))
    .replace(/\bAPIs?\b/g, (m) => (cloud ? m : m === "APIs" ? "A P Is" : "A P I"))
    .replace(/\bLLMs?\b/g, "L L M")
    .replace(/\bAWS\b/g, "A W S")
    .replace(/\bGPU\b/g, "G P U")
    .replace(/\bRL\b/g, "R L")
    .replace(/\bPII\b/g, "P I I")
    .replace(/\bNLP\b/g, "N L P")
    .replace(/\bUMass\b/g, "U Mass")
    .replace(/\s*[•▹]\s*/g, ". ")
    .replace(/\n+/g, ". ")
    .replace(/\s*[:;]\s*/g, ", ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// Chrome cuts off long utterances, so speak sentence by sentence.
export function splitSentences(text) {
  // split after . ! ? only when followed by a space or the end, so decimals like 0.81 stay in one piece
  const parts = text.match(/(?:[^.!?]|[.!?](?!\s|$))+[.!?]*/g) || [text];
  const out = [];
  for (const p of parts.map((s) => s.trim()).filter(Boolean)) {
    if (p.length <= 220) { out.push(p); continue; }
    let cur = "";
    for (const w of p.split(/(?<=,)\s+/)) { if ((cur + " " + w).length > 200 && cur) { out.push(cur.trim()); cur = w; } else cur += " " + w; }
    if (cur.trim()) out.push(cur.trim());
  }
  return out;
}

// Prefer the most natural-sounding English voice the device has. Neural / "Natural" / "Premium" voices
// (Edge, Chrome, macOS Enhanced voices) sound far more human than the classic robotic ones.
export function pickVoice(voices) {
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang));
  const prefs = [
    /Natural.*(Guy|Davis|Christopher|Eric|Ryan|Andrew|Brian)|(Guy|Davis|Christopher|Eric|Ryan|Andrew|Brian).*(Natural|Online)/i,
    /Google UK English Male/i, /Premium.*(Daniel|Alex|Aaron|Evan|Tom)|(Daniel|Alex|Aaron|Evan|Tom).*(Premium|Enhanced)/i,
    /Daniel|Alex|Aaron|Evan|Tom|Fred/i,
    /Natural/i, /Online.*(Aria|Jenny|Sonia|Libby|Ava)|(Aria|Jenny|Sonia|Libby|Ava).*Online/i,
    /Premium|Enhanced/i, /Google UK English Female/i, /Ava|Allison|Zoe|Nicky/i,
    /Samantha|Serena|Karen|Moira|Tessa|Susan|Kate/i, /Google US English/i,
  ];
  for (const p of prefs) { const v = en.find((x) => p.test(x.name) && !/Eddy|Flo|Grandma|Rocko|Sandy|Shelley|Reed|Bad|Good|Whisper|Zarvox|Trinoids|Bells|Boing/i.test(x.name)); if (v) return v; }
  return en.find((v) => v.default) || en[0] || voices[0] || null;
}

// ---- Natural voice (neural text-to-speech through the Cloudflare Worker) ----
// If the relay can't make audio (not deployed yet, offline, rate limited), callers fall back to the browser voice.
const audioCache = new Map();
let ttsDown = false;
export const ttsAvailable = () => !!process.env.REACT_APP_CHAT_PROXY_URL && !ttsDown;
export function fetchAudio(text) {
  if (audioCache.has(text)) return audioCache.get(text);
  const base = String(process.env.REACT_APP_CHAT_PROXY_URL || "").replace(/\/+$/, "");
  const p = fetch(`${base}/tts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) })
    .then(async (r) => {
      if (!r.ok) throw new Error("tts " + r.status);
      return URL.createObjectURL(await r.blob());
    })
    .catch(() => { ttsDown = true; audioCache.delete(text); return null; });
  audioCache.set(text, p);
  return p;
}

// Splits a script into the pieces that are spoken one after another. "¶" marks a breath between ideas.
// The first piece is kept short so the voice can start almost immediately.
export function chunkSpeech(text, shortFirst = false) {
  const parts = [];
  text.split("¶").forEach((para) => {
    let cur = "";
    const flush = () => { if (cur) { parts.push({ s: cur, gap: 0 }); cur = ""; } };
    splitSentences(toSpeech(para, ttsAvailable())).forEach((s) => {
      const limit = shortFirst && parts.length === 0 ? 70 : 200;
      if (cur && (cur + " " + s).length > limit) flush();
      cur = cur ? cur + " " + s : s;
      if (shortFirst && parts.length === 0 && cur.length > 25) flush();
      else if (/[!?]$/.test(s) && cur.length > 90) flush();
    });
    flush();
    if (parts.length) parts[parts.length - 1].after = 220;
  });
  parts.forEach((p, k) => { p.gap = k ? (parts[k - 1].after || 0) : 0; });
  return parts;
}
