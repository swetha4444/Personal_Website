import { parsePost } from "./markdown";
import raw from "./posts.generated";

// Posts come from src/blog/posts/*.md, bundled by scripts/build-posts.js (the file name is the link: /blog/<name>).
const posts = raw
  .map((f) => ({ slug: f.slug, ...parsePost(f.raw) }))
  .sort((a, b) => (b.meta.date || "").localeCompare(a.meta.date || ""));

export const getPosts = () => posts;
export const usePosts = () => posts;

export const fmtDate = (d) => { const t = new Date(d + "T12:00:00"); return isNaN(t) ? d : t.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }); };
