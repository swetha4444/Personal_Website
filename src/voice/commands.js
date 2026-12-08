// Understands what a visitor says to the voice guide: control words, "go to ..." navigation, or a question.
import { projects, experience, publications } from "../data/content";
import { getPosts } from "../blog/usePosts";

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
const has = (q, ...p) => p.some((x) => (` ${q} `).includes(` ${x} `));

const PAGES = [
  { route: "/", anchor: null, words: ["home", "top", "start", "beginning", "landing", "main page", "front page"], label: "the home page" },
  { route: "/", anchor: "home-about", words: ["about me", "about swetha", "who is swetha", "bio", "intro section"], label: "the about section" },
  { route: "/about", anchor: null, words: ["about", "education", "skills", "about page", "awards", "certifications"], label: "the about page" },
  { route: "/work", anchor: null, words: ["work", "experience", "jobs", "career", "internships", "work experience", "work history"], label: "her work experience" },
  { route: "/projects", anchor: null, words: ["projects", "project", "portfolio", "things she built", "builds", "what she built"], label: "her projects" },
  { route: "/research", anchor: null, words: ["research", "papers", "paper", "publications", "publication", "book"], label: "her research papers" },
  { route: "/blog", anchor: null, words: ["blog", "blogs", "blog page", "posts", "articles", "writing", "field notes", "her blog"], label: "the blog" },
  { route: "/", anchor: "home-contact", words: ["contact", "contact me", "get in touch", "email", "hire", "contact form"], label: "the contact section" },
];

// Specific things a visitor can ask for by name: a project, a job, a paper or a blog post.
const ALIASES = {
  cosda: ["cosda", "shimmer", "wearable data", "wearable project"], neuron: ["neuron", "neurons", "neuron detection", "brain project"], spiking: ["spiking", "snn", "spiking networks", "activity recognition"],
  airgap: ["airgap", "air gap", "privacy project"], pytrackx: ["pytrackx", "py track x", "tracking package", "tracking library"], poker: ["poker"], posture: ["posture", "opencv"],
  "resume analyser": ["resume analyser", "resume analyzer"], "house prices": ["house prices", "housing", "house price"], "product review": ["product review", "reviews analysis"],
  "path finding": ["path finding", "pathfinding", "path finder"], teamx: ["teamx", "team x", "fantasy", "fantasy sports"],
};
const JOBS = { job1: ["fidelity"], job2: ["keymaker", "key maker", "umass", "center for data science", "cds", "campus gen ai", "campus genai"], job3: ["bloomberg"], job4: ["ahha", "ahha lab", "harvard"], job5: ["citi", "citibank"], job6: ["first insight"] };
const PAPERS = [["argus", "knowledge graph paper", "legal paper"], ["football", "player tracking"], ["image compression", "compression"], ["hate speech", "distilbert"]];
const POSTS = { argus: ["argus", "legal graphs"], imu: ["imu", "spiking blog", "sensor blog"], context: ["context window", "kv cache", "long chats", "slow chats"], routing: ["okf", "tool lookup", "tool lookups", "191 tools"] };

function destinations() {
  const out = [];
  PAGES.forEach((p) => p.words.forEach((w) => out.push({ w, nav: { route: p.route, anchor: p.anchor }, label: p.label, generic: true })));
  projects.forEach((pr) => {
    const t = pr.title.toLowerCase();
    Object.keys(ALIASES).filter((k) => t.includes(k)).forEach((k) => ALIASES[k].forEach((w) => out.push({ w, nav: { route: "/projects", project: pr.title }, label: `the ${pr.title.split(/[:(\-–]/)[0].trim()} project` })));
  });
  experience.forEach((e) => (JOBS[e.id] || []).forEach((w) => out.push({ w, nav: { route: "/work", anchor: `job-${e.id}` }, label: `her ${e.company.split(",")[0]} experience` })));
  publications.forEach((pb, i) => {
    const t = pb.title.toLowerCase();
    PAPERS.filter((al) => t.includes(al[0])).forEach((al) => al.forEach((w) => out.push({ w, nav: { route: "/research", anchor: `pub-${i}` }, label: `the paper: ${pb.title.split(":")[0]}` })));
  });
  getPosts().forEach((post) => {
    const key = Object.keys(POSTS).find((k) => post.slug.includes(k));
    [...(key ? POSTS[key] : []), post.meta.title.toLowerCase()].forEach((w) => out.push({ w, nav: { route: `/blog/${post.slug}`, anchor: null }, label: `the blog post: ${post.meta.title}` }));
  });
  return out;
}

// Finds the place a visitor asked to be taken to, or null.
export function findDestination(raw) {
  const q = norm(raw);
  const verb = q.match(/(?:^|\s)(?:please |can you |could you |can we |let s |lets )?(?:take me to|take me|go to|go over to|head to|navigate to|bring up|jump to|switch to|let me see|i want to see|i wanna see|can i see|show me|show|open|visit|where is|where s|where can i find|see|go)\s+(.+)$/);
  if (!verb) return null;
  const target = ` ${verb[1].replace(/\b(the|her|swethas|swetha's|swetha|page|section|please|me|to|for|a|an|of|on|at|in|about|that|this)\b/g, " ").replace(/\s+/g, " ").trim()} `;
  const original = ` ${verb[1].replace(/\s+/g, " ").trim()} `;
  let best = null;
  for (const d of destinations()) {
    if (!(target.includes(` ${d.w} `) || original.includes(` ${d.w} `))) continue;
    // a specific destination beats a generic one; then the longer match wins
    const score = d.w.length + (d.generic ? 0 : 100);
    if (!best || score > best.score) best = { ...d, score };
  }
  return best ? { route: best.nav.route, anchor: best.nav.anchor || null, project: best.nav.project || null, label: best.label } : null;
}

export function parseCommand(raw) {
  const q = norm(raw);
  if (!q) return { type: "none" };
  // "show me the resume" is a request for the document, not "resume talking"
  if (/\b(show|open|see|view|get|download|where|find|take me)\b.*\b(resume|cv)\b/.test(q) && !/\b(tour|talking|speaking)\b/.test(q)) return { type: "go", route: "/about", anchor: null, project: null, label: "her about page. Her resume is the button at the top right" };
  if (has(q, "stop", "quiet", "silence", "shut up", "cancel", "enough", "be quiet", "that's enough", "thats enough")) return { type: "stop" };
  if (has(q, "pause", "hold on", "wait")) return { type: "pause" };
  if (has(q, "resume", "continue", "go on", "keep going", "carry on")) return { type: "resume" };
  if (has(q, "next", "skip", "next one", "move on")) return { type: "next" };
  if (has(q, "previous", "go back", "back", "last one")) return { type: "prev" };
  if (has(q, "repeat", "say that again", "again", "come again")) return { type: "repeat" };
  if (/\b(start|begin|give me|take me on|do)\b.*\b(tour|walkthrough|walk through)\b/.test(q) || has(q, "tour", "show me around", "walk me through")) return { type: "tour" };
  if (/\bscroll (down|up)\b/.test(q)) return { type: "scroll", dir: /scroll up/.test(q) ? -1 : 1 };

  // "go to / show / open / take me to <place>", said in many ways
  const dest = findDestination(raw);
  if (dest) return { type: "go", ...dest };
  return { type: "question", text: raw.trim() };
}
