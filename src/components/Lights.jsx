import React from "react";

const COLORS = ["#ff2a3d", "#ffb347", "#2de2e6", "#ff5fa2", "#5aa7ff", "#ffe066"];
const N = 18;

// Strand of Christmas lights, like Joyce's wall.
export default function Lights() {
  const segs = Array.from({ length: N });
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox={`0 0 ${N * 100} 64`} preserveAspectRatio="none">
        {segs.map((_, i) => (
          <path key={i} d={`M${i * 100},6 Q${i * 100 + 50},46 ${i * 100 + 100},6`} fill="none" stroke="#1a1a1a" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {segs.map((_, i) => {
        const c = COLORS[i % COLORS.length];
        return (
          <span
            key={i}
            className="bulb"
            style={{
              left: `${((i + 0.5) / N) * 100}%`,
              top: 22,
              background: `radial-gradient(circle at 40% 30%, #fff8, ${c} 55%)`,
              boxShadow: `0 0 14px 3px ${c}, 0 0 38px 8px ${c}55`,
              animationDelay: `${(i * 0.37) % 3.4}s`,
              animationDuration: `${2.6 + (i % 5) * 0.5}s`,
            }}
          />
        );
      })}
    </div>
  );
}
