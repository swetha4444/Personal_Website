// Helpers for speaking text aloud with the browser's built-in voices.

// Turn chat-style text into something that sounds natural when read aloud.
export function toSpeech(text) {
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
    .replace(/\bAI\b/g, "A I")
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

// Prefer a natural-sounding English voice if the device has one.
export function pickVoice(voices) {
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang));
  const prefs = [/Google UK English Female/i, /Aria|Jenny|Natural|Online/i, /Samantha|Karen|Moira|Serena|Tessa/i, /Google US English/i];
  for (const p of prefs) { const v = en.find((x) => p.test(x.name)); if (v) return v; }
  return en.find((v) => v.default) || en[0] || voices[0] || null;
}
