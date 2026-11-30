import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaGithub, FaExternalLinkAlt, FaTimes } from "react-icons/fa";
import { projects } from "../data/content";
import { Page } from "../components/motion";

const filters = {
  All: () => true,
  "AI / ML": (p) => p.tags.some((t) => /AI|ML|NLP|RL|Vision|Mediapipe|BERT|Machine/i.test(t)),
  "Full-Stack": (p) => p.tags.some((t) => /Full-Stack|MERN|React|Spring|Flutter/i.test(t)),
  Data: (p) => p.tags.some((t) => /Data|Pandas|Jupyter/i.test(t)),
};

function Media({ p, full = false }) {
  const cls = full ? "w-full rounded-2xl" : "w-full h-full object-cover";
  if (p.video) return <video src={p.video} className={cls} autoPlay muted loop playsInline controls={full} />;
  // a missing image file simply stays blank instead of showing a broken-image icon
  if (p.images?.length) return <img src={p.images[0]} alt={p.title} className={cls} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />;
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
              {p.video ? <Media p={p} full /> : p.images.map((src) => <img key={src} src={src} alt="" className="w-full rounded-2xl" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />)}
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

const TILTS = [-3, 2, -1.5, 3.2, -2.2, 1.6, -2.8, 2.4];
const shortTitle = (t) => t.split(/[:(]|\s[-–]\s/)[0].trim();

// One project pinned to the wall as a polaroid.
function Polaroid({ p, i, onOpen, setRef }) {
  return (
    <motion.div
      ref={setRef}
      layout
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.5) }}
      whileHover={{ rotate: 0, y: -8, scale: 1.04, zIndex: 20 }}
      style={{ rotate: TILTS[i % TILTS.length], position: "relative" }}
      className="cursor-pointer"
      onClick={onOpen}
    >
      <span className="pin" aria-hidden="true" />
      <motion.div layoutId={p.title} className="polaroid">
        <div className="polaroid-photo"><Media p={p} /></div>
        <div className="polaroid-caption">
          <div className="polaroid-title">{shortTitle(p.title)}</div>
          <div className="polaroid-tags">{p.tags.slice(0, 3).join(" · ")}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState(null);
  const boardRef = useRef(null);
  const cardRefs = useRef({});
  const [yarn, setYarn] = useState({ w: 0, h: 0, paths: [] });

  // the voice guide opens and closes projects with these events
  useEffect(() => {
    const open = (e) => setActive(e.detail.title);
    const close = () => setActive(null);
    window.addEventListener("guide:openProject", open);
    window.addEventListener("guide:closeProject", close);
    return () => { window.removeEventListener("guide:openProject", open); window.removeEventListener("guide:closeProject", close); };
  }, []);
  const list = useMemo(() => projects.filter(filters[filter]), [filter]);

  // work out where the pins are and string red yarn between them (re-done when the layout changes)
  const computeYarn = useCallback(() => {
    const b = boardRef.current;
    if (!b) return;
    const br = b.getBoundingClientRect();
    const pts = list.map((p) => {
      const el = cardRefs.current[p.title];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left - br.left + r.width / 2, y: r.top - br.top + 4 };
    }).filter(Boolean);
    const link = (a, c) => {
      const sag = 36 + (Math.abs(c.x - a.x) + Math.abs(c.y - a.y)) * 0.09;
      return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${((a.x + c.x) / 2).toFixed(1)} ${(((a.y + c.y) / 2) + sag).toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
    };
    const paths = [];
    for (let i = 0; i < pts.length - 1; i++) {
      paths.push(link(pts[i], pts[i + 1]));
      // an occasional diagonal cross-link (never a near-vertical one, which would run through a column of cards)
      if (i % 3 === 0) {
        const far = [i + 4, i + 2].find((j) => j < pts.length && Math.abs(pts[j].x - pts[i].x) > 60 && Math.abs(pts[j].y - pts[i].y) > 20);
        if (far) paths.push(link(pts[i], pts[far]));
      }
    }
    setYarn({ w: br.width, h: br.height, paths });
  }, [list]);

  useEffect(() => {
    const t1 = setTimeout(computeYarn, 900);
    const t2 = setTimeout(computeYarn, 2200); // after images and videos have settled
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => computeYarn()) : null;
    if (ro && boardRef.current) ro.observe(boardRef.current);
    window.addEventListener("resize", computeYarn);
    return () => { clearTimeout(t1); clearTimeout(t2); if (ro) ro.disconnect(); window.removeEventListener("resize", computeYarn); };
  }, [computeYarn]);
  const selected = projects.find((p) => p.title === active);

  return (
    <Page eyebrow="Chapter Four · Files" title="Things I've built" subtitle="Pinned to the wall: research prototypes, open source and full-stack builds. Tap a polaroid for the full story.">
      <div className="flex flex-wrap gap-3 mb-8">
        {Object.keys(filters).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`btn ${filter === f ? "btn-primary" : ""}`} style={{ padding: "4px 16px" }}>{f}</button>
        ))}
      </div>

      <div
        ref={boardRef}
        className="board relative rounded-md p-6 sm:p-10"
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}
      >
        {/* red yarn between the pins; it runs behind the polaroids so it never covers their text */}
        <svg className="absolute inset-0 pointer-events-none" width={yarn.w} height={yarn.h} style={{ zIndex: 5, filter: "drop-shadow(0 3px 3px rgba(0,0,0,.65))" }} aria-hidden="true">
          {yarn.paths.map((d, k) => (
            <g key={d}>
              <motion.path d={d} fill="none" stroke="#b80f1c" strokeWidth="2.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.5 + k * 0.12, ease: "easeInOut" }} />
              <motion.path d={d} fill="none" stroke="rgba(255,150,150,.45)" strokeWidth=".8" strokeLinecap="round" strokeDasharray="2 5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.5 + k * 0.12, ease: "easeInOut" }} />
            </g>
          ))}
        </svg>

        <motion.div layout className="relative grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14" style={{ zIndex: 10 }}>
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <Polaroid key={p.title} p={p} i={i} onOpen={() => setActive(p.title)} setRef={(el) => { cardRefs.current[p.title] = el; }} />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* a faint flashlight that follows the cursor */}
        <div className="board-light" aria-hidden="true" />
      </div>

      {createPortal(
        <AnimatePresence>{selected && <Modal p={selected} onClose={() => setActive(null)} />}</AnimatePresence>,
        document.body
      )}
    </Page>
  );
}
