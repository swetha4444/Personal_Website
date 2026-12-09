import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import { Page, stagger, item } from "../components/motion";
import { usePosts, fmtDate } from "../blog/usePosts";

export default function Blog() {
  const posts = usePosts();
  const [tag, setTag] = useState("All");
  // the filter uses one broad topic per post, so it stays short even as detailed tags pile up
  const topicOf = (p) => p.meta.topic || p.meta.tags[0] || "Notes";
  const tags = useMemo(() => ["All", ...Array.from(new Set(posts.map(topicOf)))], [posts]);
  const shown = posts.filter((p) => tag === "All" || topicOf(p) === tag);
  const num = (p) => String(posts.length - posts.indexOf(p)).padStart(3, "0");
  const [lead, ...rest] = shown;

  return (
    <Page eyebrow="Chapter Six · Blog" title="Field notes" subtitle="Things I'm learning, building and thinking about. Newest entry first.">
      {posts.length === 0 && <p className="muted">No entries yet.</p>}
      {posts.length > 0 && (
        <>
          {tags.length > 2 && (
            <div className="flex flex-wrap gap-3 mb-8">
              {tags.map((t) => <button key={t} onClick={() => setTag(t)} className={`btn ${tag === t ? "btn-primary" : ""}`} style={{ padding: "4px 16px" }}>{t}</button>)}
            </div>
          )}

          {lead && (
            <motion.div key={lead.slug + tag} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Link to={`/blog/${lead.slug}`} className="blog-card blog-lead dossier file block" style={{ textDecoration: "none" }}>
                <span className="blog-num" aria-hidden="true">{num(lead)}</span>
                <div className="stamp" aria-hidden="true">Latest</div>
                <div className="file-code">Entry {num(lead)} · {fmtDate(lead.meta.date)} · {lead.meta.minutes} min read</div>
                <h2 className="blog-title-lg">{lead.meta.title}</h2>
                <p className="dossier-body mt-3" style={{ maxWidth: 560 }}>{lead.meta.summary}</p>
                <div className="flex flex-wrap items-center gap-2 mt-5">
                  {lead.meta.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}
                  <span className="blog-read">Open file <FaArrowRight size={11} /></span>
                </div>
              </Link>
            </motion.div>
          )}

          {rest.length > 0 && (
            <motion.div key={tag} className="grid md:grid-cols-2 gap-6 mt-6" variants={stagger(0.08)} initial="hidden" animate="show">
              {rest.map((p) => (
                <motion.div key={p.slug} variants={item}>
                  <Link to={`/blog/${p.slug}`} className="blog-card dossier file block h-full" style={{ textDecoration: "none" }}>
                    <span className="blog-num" aria-hidden="true">{num(p)}</span>
                    <div className="file-code">Entry {num(p)} · {fmtDate(p.meta.date)} · {p.meta.minutes} min read</div>
                    <h3 className="dossier-title" style={{ fontSize: 22 }}>{p.meta.title}</h3>
                    <p className="dossier-body mt-3">{p.meta.summary}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {p.meta.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}
                      <span className="blog-read">Open file <FaArrowRight size={11} /></span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </>
      )}
    </Page>
  );
}
