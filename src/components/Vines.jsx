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

// Vecna-style vines creeping up from the corners.
export default function Vines() {
  return (<><Cluster paths={left} side="left" /><Cluster paths={right} side="right" /></>);
}
