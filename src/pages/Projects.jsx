import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaGithub, FaExternalLinkAlt, FaTimes } from "react-icons/fa";
import { projects } from "../data/content";
import { Page, SpotCard } from "../components/motion";

const filters = {
  All: () => true,
  "AI / ML": (p) => p.tags.some((t) => /AI|ML|NLP|RL|Vision|Mediapipe|BERT|Machine/i.test(t)),
  "Full-Stack": (p) => p.tags.some((t) => /Full-Stack|MERN|React|Spring|Flutter/i.test(t)),
  Data: (p) => p.tags.some((t) => /Data|Pandas|Jupyter/i.test(t)),
};

function Media({ p, full = false }) {
  const cls = full ? "w-full rounded-2xl" : "w-full h-full object-cover";
  if (p.video) return <video src={p.video} className={cls} autoPlay muted loop playsInline controls={full} />;
  if (p.images?.length) return <img src={p.images[0]} alt={p.title} className={cls} loading="lazy" />;
  return <div className="w-full h-full" style={{ background: "linear-gradient(135deg, rgba(255, 42, 61,.35), rgba(255, 154, 61,.2))" }} />;
}

function Modal({ p, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  const links = [
    p.github_link && { href: p.github_link, label: p.github_link_frontend ? "Backend" : "GitHub", icon: <FaGithub /> },
    p.github_link_frontend && { href: p.github_link_frontend, label: "Frontend", icon: <FaGithub /> },
    p.link && { href: p.link, label: p.linkLabel || "Link", icon: <FaExternalLinkAlt size={12} /> },
  ].filter(Boolean);
  return (
    <motion.div className="fixed inset-0 z-[60] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ background: "rgba(3,1,2,0.78)", backdropFilter: "blur(8px)" }}>
      <motion.div layoutId={p.title} className="glass max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 relative" style={{ background: "rgba(16,5,8,0.97)" }} onClick={(e) => e.stopPropagation()} transition={{ type: "spring", stiffness: 280, damping: 30 }}>
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-2 muted hover:text-white transition-colors"><FaTimes /></button>
        <h2 className="text-2xl sm:text-3xl font-bold pr-8">{p.title}</h2>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <p className="muted mt-4 leading-relaxed">{p.para}</p>
          <div className="flex flex-wrap gap-2 mt-5">{p.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          {(p.video || p.images?.length > 0) && (
            <div className="mt-6 grid gap-3">
              {p.video ? <Media p={p} full /> : p.images.map((src) => <img key={src} src={src} alt="" className="w-full rounded-2xl" loading="lazy" />)}
            </div>
          )}
          <div className="flex flex-wrap gap-3 mt-6">
            {links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn">{l.icon} {l.label}</a>)}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState(null);
  const list = useMemo(() => projects.filter(filters[filter]), [filter]);
  const selected = projects.find((p) => p.title === active);

  return (
    <Page eyebrow="Chapter Four · Files" title="Things I've built" subtitle="Research prototypes, open source, and full-stack products. Click any card for the details.">
      <div className="flex flex-wrap gap-2 mb-8">
        {Object.keys(filters).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className="relative px-4 py-2 rounded-full text-sm font-medium" style={{ color: filter === f ? "#07070d" : "var(--muted)" }}>
            {filter === f && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full" style={{ background: "var(--grad)" }} transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative">{f}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div key={p.title} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.4 }}>
              <SpotCard layoutId={p.title} className="h-full flex flex-col cursor-pointer" onClick={() => setActive(p.title)}>
                <div className="h-44 overflow-hidden" style={{ borderBottom: "1px solid var(--border)" }}>
                  <motion.div className="w-full h-full" whileHover={{ scale: 1.06 }} transition={{ duration: 0.6 }}><Media p={p} /></motion.div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg leading-snug">{p.title}</h3>
                  <p className="muted text-sm mt-2 flex-1 line-clamp-3">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">{p.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}</div>
                </div>
              </SpotCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {createPortal(
        <AnimatePresence>{selected && <Modal p={selected} onClose={() => setActive(null)} />}</AnimatePresence>,
        document.body
      )}
    </Page>
  );
}
