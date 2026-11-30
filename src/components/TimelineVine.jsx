import React from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";

// A vine for a vertical timeline: wavy stem with thorns and curling side tendrils ending in pods.
// Pass a 0..1 MotionValue as `progress` to grow it with scroll; otherwise it grows once when it scrolls into view.
const f1 = (n) => n.toFixed(1);
const stemX = (y) => 9 + Math.sin(y * 0.011 + 1) * 4 + Math.sin(y * 0.027) * 2;

const STEM = (() => {
  let d = `M${f1(stemX(0))} 0`;
  for (let y = 15; y <= 1000; y += 15) d += `L${f1(stemX(y))} ${y}`;
  return d;
})();

const THORNS = (() => {
  let d = "";
  for (let y = 40, k = 0; y < 980; y += 46, k++) {
    const x = stemX(y), s = k % 2 ? 1 : -1;
    d += `M${f1(x + s * 2)} ${y}L${f1(x + s * 8)} ${y - 6}L${f1(x + s * 2)} ${y - 9}Z`;
  }
  return d;
})();

const TENDRILS = Array.from({ length: 7 }, (_, k) => {
  const y = 95 + k * 135, x = stemX(y), s = k % 2 ? 1 : -1;
  const ex = x + s * (16 + (k % 3) * 4), ey = y + 38 + (k % 2) * 14;
  const d = `M${f1(x)} ${y}Q${f1(x + s * 14)} ${y + 4} ${f1(ex)} ${f1(ey)}Q${f1(ex + s * 5)} ${f1(ey + 10)} ${f1(ex - s * 2)} ${f1(ey + 12)}`;
  return { d, px: ex - s * 2, py: ey + 12, pod: k % 2 === 0 };
});

export default function TimelineVine({ progress, className = "" }) {
  const fallback = useMotionValue(1);
  const clip = useTransform(progress ?? fallback, (v) => `inset(0 0 ${(1 - v) * 100}% 0)`);
  const motionProps = progress
    ? { style: { clipPath: clip } }
    : { initial: { clipPath: "inset(0 0 100% 0)" }, whileInView: { clipPath: "inset(0 0 0% 0)" }, viewport: { once: true, margin: "-60px" }, transition: { duration: 2.6, ease: [0.3, 0.7, 0.2, 1] } };

  return (
    <motion.div className={`absolute left-0 top-0 bottom-0 pointer-events-none ${className}`} style={{ width: 22 }} {...motionProps}>
      <svg viewBox="0 0 22 1000" preserveAspectRatio="none" width="22" height="100%" style={{ overflow: "visible", filter: "drop-shadow(0 0 5px rgba(255,42,61,.45))" }} aria-hidden="true">
        {/* stem: red rim under a dark body, with a pulsing vein */}
        <path d={STEM} fill="none" stroke="rgba(255,70,70,.5)" strokeWidth="7.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d={STEM} fill="none" stroke="#14030a" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d={STEM} className="vein" />
        <path d={THORNS} fill="#14030a" stroke="rgba(255,70,70,.5)" strokeWidth=".6" strokeLinejoin="round" />
        {TENDRILS.map((t, i) => (
          <g key={i}>
            <path d={t.d} fill="none" stroke="rgba(255,70,70,.45)" strokeWidth="3.8" strokeLinecap="round" />
            <path d={t.d} fill="none" stroke="#14030a" strokeWidth="2.4" strokeLinecap="round" />
            {t.pod && <circle className="pod" cx={t.px} cy={t.py} r="2.2" fill="#ff4a4a" style={{ animationDelay: `${i * 0.5}s` }} />}
          </g>
        ))}
      </svg>
    </motion.div>
  );
}
