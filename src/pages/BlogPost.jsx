import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { usePosts, fmtDate } from "../blog/usePosts";
import { Markdown } from "../blog/markdown";

function Progress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  return <motion.div className="read-bar" style={{ scaleX: x }} aria-hidden="true" />;
}

export default function BlogPost() {
  const { slug } = useParams();
  const posts = usePosts();
  const i = posts ? posts.findIndex((p) => p.slug === slug) : -1;
  const post = i >= 0 ? posts[i] : null;
  const newer = i > 0 ? posts[i - 1] : null;
  const older = i >= 0 && i < (posts || []).length - 1 ? posts[i + 1] : null;
  const [copied, setCopied] = useState(false);
  useEffect(() => { setCopied(false); }, [slug]);
  const share = () => { try { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ } };

  return (
    <motion.main className="max-w-5xl mx-auto px-5 sm:px-8 pt-32 pb-24" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5 }}>
      <Progress />
      <Link to="/blog" className="btn mb-6 inline-flex"><FaArrowLeft size={12} /> All entries</Link>
      {!posts && <p className="muted">Decrypting the file…</p>}
      {posts && !post && <p className="muted">That entry is missing from the archive.</p>}
      {post && (
        <article className="dossier file post-sheet">
          <span className="tape" aria-hidden="true" />
          <div className="file-code">Hawkins National Laboratory · Entry {String(posts.length - i).padStart(3, "0")}</div>
          <h1 className="post-title">{post.meta.title}</h1>
          <div className="post-meta">
            <span>{fmtDate(post.meta.date)}</span><span>·</span><span>{post.meta.minutes} min read</span>
            <button onClick={share} className="post-share">{copied ? "Link copied" : "Copy link"}</button>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">{post.meta.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          <hr className="post-rule" />
          <Markdown source={post.body} />
          <div className="post-end" aria-hidden="true">❦</div>
        </article>
      )}
      {post && (newer || older) && (
        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          {older ? <Link to={`/blog/${older.slug}`} className="blog-card dossier file block p-5" style={{ textDecoration: "none" }}><div className="file-code"><FaArrowLeft size={10} /> Previous entry</div><div className="dossier-title" style={{ fontSize: 17 }}>{older.meta.title}</div></Link> : <span />}
          {newer ? <Link to={`/blog/${newer.slug}`} className="blog-card dossier file block p-5 sm:text-right" style={{ textDecoration: "none" }}><div className="file-code">Next entry <FaArrowRight size={10} /></div><div className="dossier-title" style={{ fontSize: 17 }}>{newer.meta.title}</div></Link> : <span />}
        </div>
      )}
    </motion.main>
  );
}
