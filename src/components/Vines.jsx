import React from "react";
import { motion } from "framer-motion";

const left = [
  "M0 600 C40 520 10 440 70 380 S110 270 90 200",
  "M20 600 C70 540 60 470 120 430 S170 360 160 300",
  "M0 600 C30 560 50 540 40 480 S20 420 60 380",
  "M60 600 C110 570 150 560 190 520",
];
const right = [
  "M300 600 C260 520 290 440 230 380 S190 270 210 200",
  "M280 600 C230 540 240 470 180 430 S130 360 140 300",
  "M300 600 C270 560 250 540 260 480 S280 420 240 380",
  "M240 600 C190 570 150 560 110 520",
];

function Cluster({ paths, side }) {
  return (
    <motion.svg
      viewBox="0 0 300 600"
      className="fixed bottom-0 pointer-events-none"
      style={{ [side]: 0, width: "min(26vw, 260px)", height: "min(52vh, 520px)", zIndex: 5, filter: "drop-shadow(0 0 8px rgba(255,42,61,.55))", transformOrigin: side === "left" ? "0% 100%" : "100% 100%", opacity: 0.8 }}
      animate={{ rotate: [0, side === "left" ? 1.6 : -1.6, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden="true"
    >
      {paths.map((d, i) => (
        <g key={i}>
          <motion.path d={d} fill="none" stroke="#1a0206" strokeWidth={9 - i} strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3.2, delay: 1 + i * 0.5, ease: "easeOut" }} />
          <motion.path d={d} fill="none" stroke="#ff3b4d" strokeOpacity="0.75" strokeWidth={1.6} strokeLinecap="round" strokeDasharray="2 9"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3.2, delay: 1 + i * 0.5, ease: "easeOut" }} />
        </g>
      ))}
    </motion.svg>
  );
}

// Vines hanging from the top edge, replacing the old strand of lights.
const rnd = (seed) => { const x = Math.sin(seed * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const HANGING = Array.from({ length: 11 }, (_, i) => {
  const x0 = 40 + i * 112 + (rnd(i) - 0.5) * 50;
  const len = 70 + rnd(i + 20) * 170;
  const amp = 8 + rnd(i + 40) * 16, freq = 0.025 + rnd(i + 60) * 0.02, ph = rnd(i + 80) * 6;
  let d = `M${x0.toFixed(1)} -6`;
  for (let y = 6; y <= len; y += 6) d += ` L${(x0 + Math.sin(y * freq + ph) * amp * (y / len)).toFixed(1)} ${y}`;
  return { d, w: 7 - (i % 3), delay: 0.4 + rnd(i + 5) * 1.6, sway: 5 + rnd(i + 9) * 4 };
});

function TopVines() {
  return (
    <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMin slice" className="fixed top-0 left-0 w-full pointer-events-none"
      style={{ height: "min(30vh, 260px)", zIndex: 5, filter: "drop-shadow(0 0 7px rgba(255,42,61,.55))", opacity: 0.85 }} aria-hidden="true">
      {HANGING.map((v, i) => (
        <motion.g key={i} style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
          animate={{ rotate: [0, 1.4, 0, -1.4, 0] }} transition={{ duration: v.sway, repeat: Infinity, ease: "easeInOut" }}>
          <motion.path d={v.d} fill="none" stroke="#1a0206" strokeWidth={v.w} strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3, delay: v.delay, ease: "easeOut" }} />
          <motion.path d={v.d} fill="none" stroke="#ff3b4d" strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 9"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3, delay: v.delay, ease: "easeOut" }} />
        </motion.g>
      ))}
    </svg>
  );
}

// Vecna-style vines: hanging from the top and creeping up from the bottom corners.
export default function Vines() {
  return (<><TopVines /><Cluster paths={left} side="left" /><Cluster paths={right} side="right" /></>);
}
