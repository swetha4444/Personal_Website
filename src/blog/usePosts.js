import { useEffect, useState } from "react";
import { parsePost } from "./markdown";

// Every .md file in ./posts becomes a post; the file name is its link (/blog/<name>).
const ctx = require.context("./posts", false, /\.md$/);
const files = ctx.keys().map((k) => ({ slug: k.replace("./", "").replace(/\.md$/, ""), url: ctx(k) }));

let cache = null;
export function usePosts() {
  const [posts, setPosts] = useState(cache);
  useEffect(() => {
    if (cache) return;
    let live = true;
    Promise.all(files.map((f) => fetch(f.url).then((r) => r.text()).then((t) => ({ slug: f.slug, ...parsePost(t) }))))
      .then((all) => { cache = all.sort((a, b) => (b.meta.date || "").localeCompare(a.meta.date || "")); if (live) setPosts(cache); })
      .catch(() => { if (live) setPosts([]); });
    return () => { live = false; };
  }, []);
  return posts;
}

export const fmtDate = (d) => { const t = new Date(d + "T12:00:00"); return isNaN(t) ? d : t.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }); };
