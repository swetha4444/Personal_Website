// Understands what a visitor says to the voice guide: control words, "go to ..." navigation, or a question.
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
const has = (q, ...p) => p.some((x) => (` ${q} `).includes(` ${x} `));

const PAGES = [
  { route: "/", anchor: null, words: ["home", "top", "start", "beginning", "landing"], label: "the home page" },
  { route: "/", anchor: "home-about", words: ["about me", "about swetha", "who is swetha", "bio"], label: "the about section" },
  { route: "/about", anchor: null, words: ["about", "education", "skills", "about page"], label: "the about page" },
  { route: "/work", anchor: null, words: ["work", "experience", "jobs", "career", "internships", "work experience"], label: "her work experience" },
  { route: "/projects", anchor: null, words: ["projects", "project", "portfolio", "things she built", "builds"], label: "her projects" },
  { route: "/research", anchor: null, words: ["research", "papers", "paper", "publications", "publication"], label: "her research papers" },
  { route: "/", anchor: "home-contact", words: ["contact", "contact me", "get in touch", "email", "hire"], label: "the contact section" },
];

export function parseCommand(raw) {
  const q = norm(raw);
  if (!q) return { type: "none" };
  if (has(q, "stop", "quiet", "silence", "shut up", "cancel", "enough", "be quiet", "that's enough", "thats enough")) return { type: "stop" };
  if (has(q, "pause", "hold on", "wait")) return { type: "pause" };
  if (has(q, "resume", "continue", "go on", "keep going", "carry on")) return { type: "resume" };
  if (has(q, "next", "skip", "next one", "move on")) return { type: "next" };
  if (has(q, "previous", "go back", "back", "last one")) return { type: "prev" };
  if (has(q, "repeat", "say that again", "again", "come again")) return { type: "repeat" };
  if (/\b(start|begin|give me|take me on|do)\b.*\b(tour|walkthrough|walk through)\b/.test(q) || has(q, "tour", "show me around", "walk me through")) return { type: "tour" };
  if (/\bscroll (down|up)\b/.test(q)) return { type: "scroll", dir: /scroll up/.test(q) ? -1 : 1 };

  // "go to / show / open / take me to <place>"
  const m = q.match(/^(?:please )?(?:go to|go|show me|show|open|take me to|take me|navigate to|bring up|jump to|switch to|let me see|i want to see|see)\s+(?:the |her |swethas |swetha's )?(.+)$/);
  if (m) {
    const target = m[1].replace(/\b(page|section|please)\b/g, "").trim();
    let best = null, bestLen = 0;
    for (const p of PAGES) for (const w of p.words) if ((` ${target} `).includes(` ${w} `) && w.length > bestLen) { best = p; bestLen = w.length; }
    if (best) return { type: "go", route: best.route, anchor: best.anchor, label: best.label };
  }
  return { type: "question", text: raw.trim() };
}
