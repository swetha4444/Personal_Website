import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaGraduationCap } from "react-icons/fa";
import { publications, profile } from "../data/content";
import { Page } from "../components/motion";

const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const N = publications.length;

// One paper = one spread. `side` is "left" (title page), "right" (abstract page) or "both" (phone: a single page).
function PageContent({ i, side }) {
  const p = publications[i];
  const title = (
    <>
      <div className="book-folio">Vol. {roman[i]} · {p.year}</div>
      <h2 className="book-title">{p.title}</h2>
      <div className="book-rule" aria-hidden="true">❦</div>
      <p className="book-authors">{p.authors}</p>
      <p className="book-venue">{p.journal}</p>
    </>
  );
  const abstract = (
    <>
      <div className="book-folio">Abstract</div>
      <p className="book-abstract">{p.abstract}</p>
      <a href={p.link} target="_blank" rel="noreferrer" className="book-link">Read the paper <FaExternalLinkAlt size={10} /></a>
    </>
  );
  if (side === "left") return <>{title}<div className="book-num">{i * 2 + 1}</div></>;
  if (side === "right") return <>{abstract}<div className="book-num">{i * 2 + 2}</div></>;
  return <>{title}<div className="book-rule" aria-hidden="true" style={{ margin: ".5rem 0" }}>✦</div>{abstract}<div className="book-num">{i + 1}</div></>;
}

function useNarrow() {
  const q = "(max-width: 760px)";
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setNarrow(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return narrow;
}

function Book() {
  const narrow = useNarrow();
  const [cur, setCur] = useState(0);      // paper being read
  const [flip, setFlip] = useState(null); // { dir: 1 | -1, to }
  const start = useRef(null);

  const turn = useCallback((dir) => {
    if (flip) return;
    const to = cur + dir;
    if (to < 0 || to >= N) return;
    setFlip({ dir, to });
  }, [flip, cur]);

  // the voice guide opens the book at a paper
  useEffect(() => {
    const f = (e) => { setFlip(null); setCur(Math.max(0, Math.min(N - 1, e.detail.index || 0))); };
    window.addEventListener("guide:openPaper", f);
    return () => window.removeEventListener("guide:openPaper", f);
  }, []);
  // arrow keys turn pages
  useEffect(() => {
    const f = (e) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [turn]);

  const fwd = flip?.dir === 1;
  const done = () => { setCur(flip.to); setFlip(null); };
  const T = { duration: 1.0, ease: [0.45, 0.05, 0.25, 1] };

  // what lies under a turning sheet
  const under = flip && narrow ? (fwd ? flip.to : cur) : cur;
  const leftI = flip && !narrow && !fwd ? flip.to : cur;
  const rightI = flip && !narrow && fwd ? flip.to : cur;

  return (
    <div id="pub-book" className="book-wrap">
      <div
        className="book"
        style={{ perspective: 1800 }}
        onPointerDown={(e) => { start.current = e.clientX; }}
        onPointerUp={(e) => { if (start.current != null) { const dx = e.clientX - start.current; if (Math.abs(dx) > 55) turn(dx < 0 ? 1 : -1); start.current = null; } }}
      >
        <span className="book-ribbon" aria-hidden="true" />
        {narrow ? (
          <div className="book-page book-single"><PageContent i={under} side="both" /></div>
        ) : (
          <>
            <div className="book-page book-left"><PageContent i={leftI} side="left" /></div>
            <div className="book-page book-right"><PageContent i={rightI} side="right" /></div>
          </>
        )}

        {flip && (
          <motion.div
            className={`book-sheet ${narrow ? "book-sheet-full" : ""}`}
            style={narrow ? { left: 6, transformOrigin: "left center" } : { [fwd ? "left" : "right"]: "50%", transformOrigin: fwd ? "left center" : "right center" }}
            initial={{ rotateY: narrow && !fwd ? -180 : 0 }}
            animate={{ rotateY: narrow ? (fwd ? -180 : 0) : (fwd ? -180 : 180) }}
            transition={T}
            onAnimationComplete={done}
          >
            {narrow ? (
              <>
                <div className="book-page book-single book-face"><PageContent i={fwd ? cur : flip.to} side="both" /></div>
                <div className="book-page book-single book-face book-back"><div className="book-paperback" /></div>
              </>
            ) : (
              <>
                <div className={`book-page ${fwd ? "book-right" : "book-left"} book-face`}><PageContent i={cur} side={fwd ? "right" : "left"} /></div>
                <div className={`book-page ${fwd ? "book-left" : "book-right"} book-face book-back`}><PageContent i={flip.to} side={fwd ? "left" : "right"} /></div>
              </>
            )}
            <span className="book-sheet-shade" aria-hidden="true" />
          </motion.div>
        )}
      </div>

      <div className="book-nav">
        <button className="btn" onClick={() => turn(-1)} disabled={cur === 0 || !!flip} aria-label="Previous paper">⬅ <span className="hidden sm:inline">Back</span></button>
        <div className="book-dots" role="tablist" aria-label="Papers">
          {publications.map((p, i) => (
            <button key={p.title} role="tab" aria-selected={i === cur} aria-label={`Paper ${i + 1}: ${p.title}`} className={`book-dot ${i === cur ? "on" : ""}`} onClick={() => !flip && setCur(i)} />
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => turn(1)} disabled={cur === N - 1 || !!flip} aria-label="Next paper"><span className="hidden sm:inline">Turn</span> ➜</button>
      </div>
      <p className="book-hint muted">Paper {cur + 1} of {N} · {narrow ? "swipe or tap the arrows" : "arrows, swipe, or ← →"}</p>
    </div>
  );
}

export default function Research() {
  return (
    <Page eyebrow="Chapter Five · Research" title="Publications" subtitle="One volume from the Hawkins library. Every page turn is a new paper.">
      <div className="max-w-5xl grid gap-8">
        <Book />
        <motion.a href={profile.scholar} target="_blank" rel="noreferrer" className="btn self-start" whileHover={{ x: 4 }}>
          <FaGraduationCap /> All on Google Scholar
        </motion.a>
      </div>
    </Page>
  );
}
