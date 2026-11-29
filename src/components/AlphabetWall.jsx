import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";

// Chapter headings styled like Joyce's alphabet wall: hand-painted marker letters (no backing),
// a coloured bulb on a drooping wire above each letter that lights up one after another.
const COLORS = ["#ff3b4d", "#ffb347", "#35e0e6", "#ff6fae", "#5aa7ff", "#fff1a8", "#7dff7a"];
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function Cell({ ch, i, lit, color }) {
  const isLetter = /[A-Z0-9]/.test(ch);
  const rot = (hash(i + 1) - 0.5) * 10;
  const dy = (hash(i + 7) - 0.5) * 6;
  return (
    <span className="relative inline-flex flex-col items-center" style={{ minWidth: isLetter ? "0.9em" : "0.55em", padding: "0 0.05em" }}>
      {/* wire segment that sags between neighbouring bulbs */}
      <svg className="absolute left-0 top-0 w-full" height="18" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true" style={{ overflow: "visible" }}>
        <path d="M-2 2 Q50 17 102 2" fill="none" stroke="#3b5a42" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
      </svg>
      {isLetter ? (
        <motion.span
          className="relative block"
          style={{ marginTop: 7, width: 11, height: 18, borderRadius: "50% 50% 46% 46%", background: `radial-gradient(circle at 38% 30%, #fff9, ${color} 60%)`, transformOrigin: "50% 0" }}
          initial={{ opacity: 0.28, filter: "brightness(.45) saturate(.5)", boxShadow: `0 0 0 0 ${color}00` }}
          animate={lit
            ? { opacity: [0.28, 1, 0.5, 1, 0.8, 1], filter: "brightness(1.35) saturate(1.2)", boxShadow: `0 0 10px 3px ${color}, 0 0 26px 8px ${color}66` }
            : { opacity: 0.28 }}
          transition={{ duration: 0.7, delay: i * 0.11, times: [0, 0.2, 0.4, 0.6, 0.8, 1] }}
        >
          <span className="absolute left-1/2 -translate-x-1/2 bg-[#141414]" style={{ top: -5, width: 7, height: 6, borderRadius: 2 }} />
        </motion.span>
      ) : <span style={{ height: 25 }} />}
      <span
        className="block"
        style={{ fontFamily: "'Permanent Marker', 'Rock Salt', cursive", color: "#f6e7d2", textShadow: "0 0 10px rgba(255,170,120,.45), 0 1px 0 rgba(0,0,0,.6)", lineHeight: 1, transform: `translateY(${dy}px) rotate(${rot}deg)`, marginTop: 6, fontSize: "1em", opacity: 0.97 }}
      >
        {ch === " " ? " " : ch}
      </span>
    </span>
  );
}

export default function AlphabetWall({ text, className = "", size = "clamp(0.72rem, 3.3vw, 1.9rem)" }) {
  const ref = useRef(null);
  const lit = useInView(ref, { once: true, margin: "-40px" });
  const chars = text.toUpperCase().split("");
  let n = 0;
  return (
    <div className={className}>
      <div
        ref={ref}
        role="img"
        aria-label={text}
        className="inline-flex flex-wrap items-start max-w-full gap-y-2"
        style={{ fontSize: size, padding: "0 4px 4px" }}
      >
        {chars.map((ch, i) => {
          const idx = /[A-Z0-9]/.test(ch) ? n++ : n;
          return <Cell key={i} ch={ch} i={i} lit={lit} color={COLORS[idx % COLORS.length]} />;
        })}
      </div>
    </div>
  );
}
