// Offline answer engine for the portfolio chatbot. Every answer is built from src/data/content.js,
// so it stays in sync with the rest of the site. It understands intent, specific companies / projects /
// skills (with typo tolerance), keeps a little context for follow-ups, and suggests next questions.
import { profile, skills, stats, experience, projects, publications, education, awards } from "../data/content";

const NAME = profile.name;
const FIRST = NAME.split(" ")[0];
const STOP = new Set("a an the of in on at to for and or is are was were be been do does did you your her his she he they it its this that with about tell me please can could would what which who whom how when where why any have has had from by as into over under than then so if just also really very more some".split(" "));

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#.\s/-]/g, " ").replace(/\s+/g, " ").trim();
const toks = (s) => norm(s).split(" ").filter((t) => t && !STOP.has(t));
const has = (q, ...ph) => ph.some((p) => (p.includes(" ") || p.length > 5 ? q.includes(p) : new RegExp(`(^|[^a-z0-9])${p.replace(/[+.]/g, "\\$&")}($|[^a-z0-9])`).test(q)));

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// does the query contain this word (exactly, or within a typo for longer words)?
const fuzzyHas = (qTokens, word) => qTokens.some((t) => t === word || (t.length >= 5 && word.length >= 5 && lev(t, word) <= (word.length >= 8 ? 2 : 1)));

const bullets = (arr) => arr.map((x) => `• ${x}`).join("\n");
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const abs = (url) => (typeof window !== "undefined" && url.startsWith("/") ? window.location.origin + url : url);

// ---------- entities ----------
const JOBS = {
  job1: ["fidelity", "fidelity investments"],
  job2: ["keymaker", "center for data science", "cds", "campus genai", "campusgenai", "shimmer", "birdflu", "birdflumap", "birdflow", "neuron", "wearable"],
  job3: ["bloomberg", "extern", "graphrag"],
  job4: ["ahha", "ahha lab", "multimodal", "vision-language", "vlm", "harvard", "mass general", "stroke"],
  job5: ["citi", "citibank", "citi chennai", "kafka", "spring boot"],
  job6: ["first insight", "firstinsight", "sentiment", "lda"],
};
const PROJECT_ALIASES = {
  "COSDA": ["cosda", "shimmer", "wearable", "wearables", "dock", "docking"],
  "End-to-End Neuron": ["neuron", "neurons", "worm", "elegans", "whole-brain", "cellpose", "brain"],
  "AirgapAgentLite": ["airgap", "airgapagent", "air gap", "privacy", "pii", "guardrails"],
  "PyTrackX": ["pytrackx", "pytrack", "tracking library", "pypi"],
  "Poker AI": ["poker", "texas", "mcts", "expectiminimax"],
  "OpenCV Project": ["opencv", "posture", "tkinter", "mediapipe"],
  "Resume Analyser": ["resume analyser", "resume analyzer", "resume parser", "resume analysis"],
  "House Prices": ["house", "housing", "zillow", "price", "prices"],
  "Product Review": ["product review", "reviews", "review analysis"],
  "Path Finding": ["pathfinding", "path finding", "a*", "bfs", "dfs"],
  "Activity Recognition": ["activity recognition", "spiking", "snn", "simclr", "imu", "self-supervised", "self supervised", "har", "wearable activity", "motion data"],
  "TeamX": ["teamx", "fantasy", "flutter"],
};
const SKILL_GROUPS = {
  Languages: ["language", "languages", "programming"],
  "AI / Agents": ["ai", "ml", "llm", "llms", "agents", "agent", "machine learning", "deep learning", "genai"],
  "Frontend / Backend": ["frontend", "front-end", "backend", "back-end", "web", "full stack", "fullstack", "api", "apis"],
  Data: ["database", "databases", "data", "storage"],
  "Cloud & DevOps": ["cloud", "devops", "infrastructure", "infra", "deployment"],
  "Security / Testing": ["security", "testing", "tests"],
};
const ALL_SKILLS = Object.entries(skills).flatMap(([group, list]) => list.map((s) => ({ s, group, n: norm(s) })));

function findJob(q, qt) {
  let best = null, bestScore = 0;
  for (const [id, words] of Object.entries(JOBS)) {
    let sc = 0;
    for (const w of words) { if (q.includes(w)) sc += w.length > 4 ? 3 : 2; else if (!w.includes(" ") && fuzzyHas(qt, w)) sc += 2; }
    if (sc > bestScore) { bestScore = sc; best = id; }
  }
  if (bestScore >= 2) return experience.find((e) => e.id === best);
  if (has(q, "umass") && !has(q, "gpa", "degree", "ms ", "master", "study", "student", "education")) return experience.find((e) => e.id === "job2");
  return null;
}
const projectKey = (p) => Object.keys(PROJECT_ALIASES).find((k) => p.title.toLowerCase().includes(k.toLowerCase())) || p.title.split(/[:(]/)[0].trim();
const JOB_CHIP = { job1: "Fidelity", job2: "KeyMaker (UMass CDS)", job3: "Bloomberg", job4: "AHHA Lab", job5: "Citi", job6: "First Insight" };
const pubChip = (p) => (/argus/i.test(p.title) ? "ARGUS paper" : /football/i.test(p.title) ? "Football tracking paper" : /compression/i.test(p.title) ? "Image compression paper" : /hate/i.test(p.title) ? "Hate speech paper" : p.title.split(":")[0].slice(0, 30));

function findProject(q, qt) {
  const titleKey = projectKey;
  let best = null, bestScore = 0;
  for (const p of projects) {
    const key = titleKey(p);
    let sc = 0;
    if (key) for (const w of PROJECT_ALIASES[key]) {
      // short aliases (snn, har, imu...) must match as whole words; longer ones can match anywhere
      if (w.length <= 4 ? new RegExp(`(^|[^a-z0-9])${w.replace(/[*+.]/g, "\\$&")}($|[^a-z0-9])`).test(q) : q.includes(w)) sc += w.length > 4 ? 4 : 3;
      else if (!w.includes(" ") && w.length >= 6 && fuzzyHas(qt, w)) sc += 3;
    }
    for (const t of toks(p.title)) if (t.length > 3 && qt.includes(t)) sc += 1;
    if (sc > bestScore) { bestScore = sc; best = p; }
  }
  return bestScore >= 3 ? best : null;
}
function findSkill(q) {
  const hits = ALL_SKILLS.filter(({ n }) => n.length > 1 && new RegExp(`(^|[^a-z0-9])${n.replace(/[+.#/]/g, "\\$&")}($|[^a-z0-9])`).test(q));
  return hits.sort((a, b) => b.n.length - a.n.length)[0] || null;
}

// ---------- answers ----------
const CHIPS_HOME = ["What are her projects?", "Tell me about her experience", "What are her skills?", "Research papers", "How can I contact her?"];

const jobLine = (e) => `${e.company}: ${e.role} (${e.period})`;
function answerJob(e, more = false) {
  const lines = more ? e.description.slice(3) : e.description.slice(0, 3);
  const links = e.links && !more ? `\n\nLinks:\n${e.links.map((l) => `• ${l.label}: ${l.href}`).join("\n")}` : "";
  const text = `${e.role} at ${e.company} (${e.period}).\n\n${bullets(lines.length ? lines : e.description)}\n\nTools: ${e.skills.join(", ")}${links}`;
  const sug = [];
  if (!more && e.description.length > 3) sug.push("Tell me more");
  sug.push("All experience", "What are her skills?");
  return { text, suggestions: sug, ctx: { type: "job", id: e.id } };
}
function answerProject(p, more = false) {
  const links = [p.github_link && `GitHub: ${p.github_link}`, p.github_link_frontend && `Frontend: ${p.github_link_frontend}`, p.link && `${p.linkLabel || "More info"}: ${p.link}`].filter(Boolean);
  const text = more
    ? `${p.title}\n\n${p.para}`
    : `${p.title}\n\n${p.description}\n\nBuilt with: ${p.tags.join(", ")}${links.length ? `\n\n${links.join("\n")}` : ""}`;
  return { text, suggestions: [more ? "Her other projects" : "Tell me more", "All projects", "Her experience"], ctx: { type: "project", title: p.title } };
}
function answerPub(p) {
  return { text: `${p.title} (${p.year})\n${p.authors}\n${p.journal}\n\n${p.abstract}\n\nRead it: ${p.link}`, suggestions: ["All publications", "Her experience"], ctx: { type: "pub", title: p.title } };
}

const intents = [
  { name: "greeting", test: (q) => /^(hi|hello|hey|hiya|yo|sup|good (morning|afternoon|evening)|namaste)\b/.test(q) && q.split(" ").length <= 5,
    run: () => ({ text: `${pick(["Hi there!", "Hello!", "Hey!"])} I'm ${FIRST}'s portfolio assistant. Ask me about her projects, experience, skills, research or how to reach her.`, suggestions: CHIPS_HOME }) },
  { name: "thanks", test: (q) => has(q, "thanks", "thank you", "thx", "appreciate") && q.split(" ").length <= 6,
    run: () => ({ text: "You're welcome! Anything else you'd like to know?", suggestions: CHIPS_HOME }) },
  { name: "bye", test: (q) => /^(bye|goodbye|see you|cya|later)\b/.test(q),
    run: () => ({ text: `Thanks for stopping by! If you'd like to reach ${FIRST}: ${profile.email} or ${profile.emailPersonal}`, suggestions: [] }) },
  { name: "help", test: (q) => has(q, "help", "what can you do", "what can i ask", "options", "commands", "menu"),
    run: () => ({ text: `I can answer questions about ${FIRST}:\n${bullets(["Her work experience and each company", "Projects (e.g. AirGapAgentLite, COSDA, TeamX)", "Skills, and whether she knows a specific tool", "Research papers", "Education and awards", "Contact links and her resume"])}\n\nTry asking in your own words.`, suggestions: CHIPS_HOME }) },
  { name: "roll", test: (q) => has(q, "roll", "d20", "dice", "d&d", "dnd", "dungeons"),
    run: () => { const v = 1 + Math.floor(Math.random() * 20); return { text: `🎲 You rolled a ${v}${v === 20 ? " — NATURAL 20! The gate opens." : v === 1 ? " — critical fail. The Demogorgon notices you." : v >= 15 ? " — success!" : ". Roll again?"}\n\nTip: click the d20 on the home page character card to roll it there.`, suggestions: ["Roll again", "Her projects"] }; } },
  { name: "fun", test: (q) => has(q, "stranger things", "demogorgon", "vecna", "upside down", "hawkins", "eleven", "hellfire", "castle byers", "will byers"),
    run: () => ({ text: "This site is a Stranger Things fan tribute: the Upside Down backdrop, a 3D Demogorgon, Vecna and Castle Byers, the alphabet-wall headings and the D&D character card. Scroll down the home page to meet them.", suggestions: ["How was this site built?", "Her projects"] }) },
  { name: "site", test: (q) => has(q, "this site", "this website", "how was this", "how did you build", "how is this built", "made with", "source code") || (has(q, "website", "site", "portfolio") && has(q, "built", "made", "build", "stack", "code", "tech")),
    run: () => ({ text: "This portfolio is built with React, Tailwind CSS and Framer Motion for the animation, and three.js (react-three-fiber) for the 3D scenes and models. It's deployed on GitHub Pages: https://github.com/swetha4444/Personal_Website", suggestions: ["Her skills", "Her projects"] }) },
  { name: "contact", test: (q) => has(q, "contact", "email", "e-mail", "reach", "linkedin", "github", "scholar", "get in touch", "social", "connect", "message", "phone"),
    run: () => ({ text: `You can reach ${FIRST} here:\n${bullets([`Email (university): ${profile.email}`, `Email (personal): ${profile.emailPersonal}`, `LinkedIn: ${profile.linkedin}`, `GitHub: ${profile.github}`, `Google Scholar: ${profile.scholar}`, `Portfolio: https://swetha4444.github.io/Personal_Website/`])}`, suggestions: ["Download resume", "Is she open to work?"] }) },
  { name: "resume", test: (q) => has(q, "resume", "cv", "curriculum"),
    run: () => ({ text: `Here's ${FIRST}'s resume (PDF): ${abs(profile.resume)}`, suggestions: ["Her experience", "Her skills", "Contact"] }) },
  { name: "hire", test: (q) => has(q, "hire", "hiring", "available", "availability", "open to", "opportunit", "job offer", "recruit", "internship", "full-time", "full time", "collaborat"),
    run: () => ({ text: `${FIRST} is open to roles, research collaborations and interesting problems. The best way to reach her is ${profile.email} or ${profile.emailPersonal}, or on LinkedIn: ${profile.linkedin}`, suggestions: ["Download resume", "Her experience"] }) },
  { name: "education", test: (q) => has(q, "education", "degree", "university", "college", "study", "studied", "studying", "school", "gpa", "masters", "master's", "bachelor", "graduat", "major"),
    run: () => ({ text: `Education:\n${bullets(education.map((e) => `${e.degree}, ${e.school} (${e.when}), GPA ${e.gpa}`))}\n\nAwards & certifications:\n${bullets(awards)}`, suggestions: ["Her experience", "Research papers"] }) },
  { name: "awards", test: (q) => has(q, "award", "awards", "certification", "certifications", "certified", "hackathon", "achievement", "achievements"),
    run: () => ({ text: `Awards & certifications:\n${bullets(awards)}`, suggestions: ["Education", "Her experience"] }) },
  { name: "stats", test: (q) => has(q, "impact", "metrics", "numbers", "accomplish", "results", "stats", "deployments", "users", "scale", "how many"),
    run: () => ({ text: `Some highlights:\n${bullets(stats.map((s) => `${s.value} ${s.label}`))}`, suggestions: ["Her experience", "Her projects"] }) },
  { name: "research", test: (q) => has(q, "research", "paper", "papers", "publication", "publications", "published", "journal", "arxiv", "citation", "scholar", "emnlp", "nllp"),
    run: (q) => {
      const hit = publications.find((p) => has(q, ...toks(p.title).filter((t) => t.length > 5).slice(0, 4)) || (has(q, "argus", "emnlp") && /argus/i.test(p.title)) || (has(q, "football") && /football/i.test(p.title)) || (has(q, "hate", "distilbert") && /hate/i.test(p.title)) || (has(q, "compression") && /compression/i.test(p.title)));
      if (hit) return answerPub(hit);
      return { text: `Publications:\n${bullets(publications.map((p) => `${p.title} (${p.year}, ${p.journal})`))}\n\nGoogle Scholar: ${profile.scholar}`, suggestions: publications.map(pubChip) }; } },
  { name: "now", test: (q) => has(q, "currently", "right now", "at the moment", "latest", "recent", "present", "nowadays", "what is she doing", "what's she doing"),
    run: () => { const cur = experience.filter((e) => /present/i.test(e.period) || e.id === "job1"); return { text: `Right now ${FIRST} is:\n${bullets(cur.map(jobLine))}\n\nand finishing her MS in Computer Science at UMass Amherst (expected Dec 2026).`, suggestions: ["Fidelity", "KeyMaker (UMass CDS)", "Education"] }; } },
  { name: "experience", test: (q) => has(q, "experience", "work history", "worked", "work experience", "jobs", "job", "career", "employ", "companies", "company", "intern", "internship", "internships", "background", "professional"),
    run: () => ({ text: `${FIRST}'s experience:\n${bullets(experience.map(jobLine))}\n\nAsk about any of them for details.`, suggestions: experience.map((e) => JOB_CHIP[e.id]) }) },
  { name: "projects", test: (q) => has(q, "project", "projects", "built", "build", "portfolio of", "side project", "github repos", "open source", "open-source"),
    run: () => ({ text: `Projects:\n${bullets(projects.map((p) => p.title.split(":")[0]))}\n\nAsk about any of them for details.`, suggestions: projects.slice(0, 6).map((p) => `Tell me about ${projectKey(p)}`) }) },
  { name: "skills", test: (q) => has(q, "skill", "skills", "technolog", "tech stack", "stack", "tools", "languages", "frameworks", "expertise", "proficient", "good at", "know"),
    run: (q) => {
      const grp = Object.entries(SKILL_GROUPS).find(([, ws]) => ws.some((w) => (w.length <= 3 ? new RegExp(`\\b${w}\\b`).test(q) : q.includes(w))));
      if (grp) return { text: `${grp[0]}: ${skills[grp[0]].join(", ")}`, suggestions: ["All skills", "Her projects"] };
      return { text: `Skills:\n${Object.entries(skills).map(([g, l]) => `• ${g}: ${l.join(", ")}`).join("\n")}`, suggestions: ["AI / agents skills", "Cloud skills", "Her projects"] }; } },
  { name: "about", test: (q) => has(q, "who is", "who are", "who's", "about her", "about swetha", "tell me about", "introduce", "introduction", "summary", "overview", "bio", "yourself") || /^(who|about)\b/.test(q),
    run: () => ({ text: `${NAME} is a software developer and AI engineer. ${profile.about}\n\nCurrently: AI Engineer Intern at Fidelity, and finishing an MS in Computer Science at UMass Amherst (GPA 3.95).`, suggestions: ["Her experience", "Her projects", "Research papers"] }) },
];

// where each topic lives on the site (the voice guide scrolls / navigates there while it explains)
const NAV = { projects: { route: "/projects" }, experience: { route: "/work" }, now: { route: "/work" }, research: { route: "/research" }, about: { route: "/about" }, education: { route: "/about" }, awards: { route: "/about" }, skills: { route: "/about" }, stats: { route: "/" , anchor: "home-about" }, contact: { route: "/", anchor: "home-contact" }, hire: { route: "/", anchor: "home-contact" }, resume: { route: "/about" } };
const GENERIC = new Set(["experience", "projects", "skills", "about", "research", "education", "now", "stats", "awards"]);

// context for follow-up questions ("tell me more", "links")
let last = null;

function answerCore(raw, prevChips) {
  const q = norm(raw);
  const qt = toks(raw);
  if (!q) return { text: "Ask me something about Swetha's work, projects or skills.", suggestions: CHIPS_HOME };

  // follow-ups
  if (last && has(q, "more", "details", "elaborate", "go on", "continue", "expand") && qt.length <= 6) {
    if (last.type === "job") return answerJob(experience.find((e) => e.id === last.id), true);
    if (last.type === "project") return answerProject(projects.find((p) => p.title === last.title), true);
  }
  if (last && /^(links?|where can i (see|find) (it|that)|url|repo|source)\b/.test(q)) {
    if (last.type === "job") { const e = experience.find((x) => x.id === last.id); return { text: e.links ? `Links for ${e.company}:\n${e.links.map((l) => `• ${l.label}: ${l.href}`).join("\n")}` : `I don't have public links for ${e.company}.`, suggestions: ["All experience"] }; }
    if (last.type === "project") return answerProject(projects.find((p) => p.title === last.title));
  }

  // explicit commands from chips
  if (/^roll again$/.test(q)) return intents.find((i) => i.name === "roll").run(q);
  if (/^all (experience)$/.test(q)) return intents.find((i) => i.name === "experience").run(q);
  if (/^all projects$|^her other projects$/.test(q)) { last = null; return intents.find((i) => i.name === "projects").run(q); }
  if (/^all publications$/.test(q)) return intents.find((i) => i.name === "research").run("research");
  if (/^all skills$/.test(q)) return intents.find((i) => i.name === "skills").run("skills");
  if (/^ai (\/ agents )?skills$/.test(q)) return { text: `AI / Agents: ${skills["AI / Agents"].join(", ")}`, suggestions: ["All skills", "Her projects"] };
  if (/^cloud skills$/.test(q)) return { text: `Cloud & DevOps: ${skills["Cloud & DevOps"].join(", ")}`, suggestions: ["All skills", "Her projects"] };
  if (/^how was this site built/.test(q)) return intents.find((i) => i.name === "site").run(q);

  // small talk / meta first
  for (const name of ["greeting", "thanks", "bye", "help"]) { const it = intents.find((i) => i.name === name); if (it.test(q)) { last = null; return it.run(q); } }

  // specific entities beat generic intents
  const job = findJob(q, qt);
  const proj = findProject(q, qt);
  if (proj && (!job || has(q, "project", "built", "github") || !has(q, "work", "intern", "role", "company"))) { const a = answerProject(proj); last = a.ctx; return a; }
  if (job) { const a = answerJob(job); last = a.ctx; return a; }
  const skill = findSkill(q);
  if (skill && has(q, "know", "use", "used", "experience", "familiar", "proficient", "work with", "worked with", "skilled", "have", "does", "with") && !has(q, "skills", "all skills")) {
    const where = [...experience.filter((e) => e.skills.some((s) => norm(s) === skill.n) || e.description.some((d) => norm(d).includes(skill.n))).map((e) => e.company.split(",")[0]), ...projects.filter((p) => p.tags.some((t) => norm(t) === skill.n)).map((p) => p.title.split(/[:(-]/)[0].trim())];
    last = null;
    return { text: `Yes, ${skill.s} is on ${FIRST}'s skills list (${skill.group}).${where.length ? `\n\nShe has used it at/in: ${[...new Set(where)].slice(0, 5).join(", ")}.` : ""}`, suggestions: ["All skills", "Her experience"] };
  }

  // generic intents, in priority order
  const order = ["roll", "fun", "site", "contact", "resume", "hire", "education", "awards", "stats", "research", "now", "experience", "projects", "skills", "about"];
  for (const name of order) {
    const it = intents.find((i) => i.name === name);
    if (it.test(q) || (it.test2 && it.test2(q))) {
      const a = it.run(q); last = a.ctx || null;
      // list-style answers (all projects, all skills...) are "generic": fine for short questions, but a long
      // free-form question that merely mentions "projects" deserves a real AI answer when one is available
      if (!a.ctx && GENERIC.has(name)) a.generic = true;
      if (NAV[name]) a.nav = NAV[name];
      return a;
    }
  }

  // skill mentioned without a verb: "python?", "aws"
  if (skill) {
    const a = { text: `${skill.s} is part of ${FIRST}'s ${skill.group} skills.`, suggestions: ["All skills", "Her experience"] };
    last = null; return a;
  }
  // a paper title, or most of one
  const pubHit = publications.map((pb) => ({ pb, n: toks(pb.title).filter((t) => t.length > 3 && qt.includes(t)).length })).sort((a, b) => b.n - a.n)[0];
  if (pubHit && pubHit.n >= 2) { const a = answerPub(pubHit.pb); last = a.ctx; return a; }
  // a half-typed or shortened version of a suggestion we just offered
  const guess = prevChips.map((c) => { const ct = toks(c); const hit = ct.filter((t) => qt.some((x) => x === t || (x.length >= 3 && t.startsWith(x)))).length; return { c, sc: ct.length ? hit / ct.length : 0 }; }).sort((a, b) => b.sc - a.sc)[0];
  if (guess && guess.sc >= 0.5 && norm(guess.c) !== q) return answerCore(guess.c, []);
  last = null;
  return { text: `I'm not sure I got that. I can tell you about ${FIRST}'s projects, experience, skills, research, education or how to contact her. Try one of these:`, suggestions: CHIPS_HOME, unsure: true };
}

function navFor(r) {
  if (r.nav) return r.nav;
  const c = r.ctx;
  if (!c) return null;
  if (c.type === "project") return { route: "/projects", project: c.title };
  if (c.type === "job") return { route: "/work", anchor: `job-${c.id}` };
  if (c.type === "pub") return { route: "/research", anchor: `pub-${publications.findIndex((p) => p.title === c.title)}` };
  return null;
}

let lastChips = CHIPS_HOME;
export function answer(raw) {
  const r = answerCore(raw, lastChips);
  r.nav = navFor(r);
  lastChips = r.suggestions && r.suggestions.length ? r.suggestions : CHIPS_HOME;
  return r;
}

export const GREETING = { text: `Hi! I'm ${FIRST}'s portfolio assistant. Ask me about her projects, experience, skills or research, or tap a question below.`, suggestions: CHIPS_HOME };
