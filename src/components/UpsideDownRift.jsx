import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import AlphabetWall from "./AlphabetWall";

// "Upside Down" backdrop, drawn entirely in SVG: a red night sky, moon, pines and riders crossing a ridge,
// mirrored below the horizon as a rippling reflection. It fades into the page background at the top and
// bottom, and the riders ride across as you scroll past (no pinning, no flip).

const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const INK = "#050102";

// A pine as overlapping triangle tiers plus a trunk (silhouette only).
function Pine({ x, base, h, w, fill = INK }) {
  const tiers = 7;
  return (
    <g fill={fill}>
      <rect x={x - w * 0.04} y={base - h * 0.1} width={w * 0.08} height={h * 0.12} />
      {Array.from({ length: tiers }, (_, k) => {
        const top = base - h + (k * h * 0.82) / tiers;
        const bot = top + (h * 1.9) / tiers;
        const half = (w * (0.22 + (0.78 * (k + 1)) / tiers)) / 2;
        return <polygon key={k} points={`${x},${top} ${x - half},${bot} ${x + half},${bot}`} />;
      })}
    </g>
  );
}

const RIDERS = [
  { x: 190, hair: "short", pack: true, ph: 0 },
  { x: 345, hair: "long", pack: false, ph: 0.3 },
  { x: 420, hair: "curly", pack: false, ph: 0.15 },
  { x: 740, hair: "cap", pack: false, ph: 0.2 },
];

const Wheel = ({ cx }) => (
  <g>
    <circle cx={cx} cy="-24" r="24" fill="none" strokeWidth="3.6" />
    <g>
      {[0, 60, 120].map((a) => (
        <line key={a} x1={cx} y1="-24" x2={cx} y2="-47" strokeWidth="1.2" transform={`rotate(${a} ${cx} -24)`} />
      ))}
      <line x1={cx} y1="-1" x2={cx} y2="-47" strokeWidth="1.2" />
      <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} -24`} to={`360 ${cx} -24`} dur="0.8s" repeatCount="indefinite" />
    </g>
  </g>
);

// A rider in side view, wheels on the ridge line (y = 0), facing right.
function Rider({ x, hair, pack, ph, p }) {
  const dx = useTransform(p, [0.1, 0.9], [-430 - ph * 80, 140 - ph * 40]);
  const bob = useTransform(p, [0.1, 0.9], [0, -3 - ph * 3]);
  return (
    <motion.g style={{ x: dx, y: bob }}>
      <g transform={`translate(${x} 398) scale(1.25)`} style={{ filter: "drop-shadow(0 0 2px rgba(255,70,60,.8))" }} fill={INK} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <Wheel cx={-30} /><Wheel cx={30} />
        {/* frame, fork, bars */}
        <path d="M-30 -24 L-4 -24 L24 -58 L-8 -58 L-4 -24 M24 -58 L30 -24 M24 -58 L22 -68 L35 -66" fill="none" strokeWidth="3.2" />
        <path d="M-12 -61 L-2 -61" strokeWidth="4" />
        {/* legs */}
        <path d="M-8 -62 L8 -50 L4 -26" fill="none" strokeWidth="7" />
        <path d="M-8 -62 L-4 -42 L-10 -28" fill="none" strokeWidth="7" />
        {/* torso leaning forward, arm to bars */}
        <path d="M-12 -64 Q-6 -86 12 -94 L22 -88 Q10 -78 6 -62 Z" strokeWidth="2" />
        <path d="M16 -90 L27 -79 L33 -67" fill="none" strokeWidth="6" />
        {pack && <rect x="-15" y="-96" width="15" height="24" rx="5" transform="rotate(-18 -8 -84)" strokeWidth="1.5" />}
        {/* neck, head, hair */}
        <path d="M14 -94 L18 -100" strokeWidth="6" />
        <ellipse cx="23" cy="-107" rx="8.4" ry="9.4" strokeWidth="1.5" />
        {hair === "long" && <path d="M16 -113 Q8 -108 6 -94 Q12 -98 16 -102 Z" strokeWidth="1.5" />}
        {hair === "curly" && <><circle cx="17" cy="-113" r="5" /><circle cx="23" cy="-117" r="5.5" /><circle cx="29" cy="-113" r="5" /></>}
        {hair === "cap" && <path d="M14 -111 Q23 -122 32 -111 L38 -109 L31 -108 Z" strokeWidth="1.5" />}
        {hair === "short" && <path d="M15 -110 Q23 -120 31 -110 Q23 -113 15 -110 Z" strokeWidth="1.5" />}
      </g>
    </motion.g>
  );
}

function World({ p }) {
  return (
    <g>
      <rect width="1000" height="500" fill="url(#rift-sky)" />
      {/* smoky clouds */}
      <g filter="url(#rift-blur)" opacity=".7">
        <ellipse cx="230" cy="150" rx="260" ry="46" fill="#3a050a"><animateTransform attributeName="transform" type="translate" values="0 0;60 6;0 0" dur="38s" repeatCount="indefinite" /></ellipse>
        <ellipse cx="640" cy="215" rx="300" ry="38" fill="#4a0810"><animateTransform attributeName="transform" type="translate" values="0 0;-70 -4;0 0" dur="46s" repeatCount="indefinite" /></ellipse>
        <ellipse cx="480" cy="90" rx="240" ry="30" fill="#2a0307" />
      </g>
      {/* red moon */}
      <circle cx="850" cy="118" r="120" fill="url(#rift-moonglow)" />
      <circle cx="850" cy="118" r="52" fill="url(#rift-moon)" />
      {/* something watching from the storm */}
      <g opacity=".85" filter="url(#rift-blur2)">
        <ellipse cx="470" cy="105" rx="46" ry="18" fill="#ff5a3a" opacity=".5" />
        <path d="M470 80 L478 100 L500 104 L480 112 L486 132 L470 118 L454 132 L460 112 L440 104 L462 100 Z" fill="#ff7a50" />
      </g>
      {/* far tree line */}
      <g fill="#1a0307" opacity=".9">{[120, 210, 300, 405, 520, 640, 735, 800, 940].map((x, i) => <Pine key={x} x={x} base={402} h={70 + (i % 3) * 22} w={42} fill="#1a0307" />)}</g>
      {/* big foreground pines */}
      <Pine x={70} base={420} h={330} w={150} />
      <Pine x={955} base={420} h={250} w={120} />
      <Pine x={895} base={415} h={170} w={80} />
      {/* ridge */}
      <path d="M-20 404 Q150 392 330 400 T660 398 T1020 402 L1020 500 L-20 500 Z" fill="url(#rift-ground)" />
      <path d="M-20 404 Q150 392 330 400 T660 398 T1020 402" fill="none" stroke="#ff3b3b" strokeOpacity=".4" strokeWidth="1.5" />
      {RIDERS.map((r) => <Rider key={r.x} {...r} p={p} />)}
    </g>
  );
}

const SPORES = Array.from({ length: 36 }, (_, i) => {
  const r = rng(i + 3);
  return { left: r() * 100, size: 2 + r() * 4, dur: 9 + r() * 12, delay: -r() * 14, o: 0.25 + r() * 0.5 };
});

export default function UpsideDownRift() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const fade = "linear-gradient(to bottom, transparent 0%, #000 24%, #000 66%, transparent 100%)";

  return (
    <section ref={ref} className="relative overflow-hidden" style={{ height: "92vh", minHeight: 560 }} aria-label="The Upside Down">
      <div className="absolute inset-0" style={{ opacity: 0.85, WebkitMaskImage: fade, maskImage: fade }}>
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="rift-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a0205" /><stop offset=".35" stopColor="#6e0912" /><stop offset=".75" stopColor="#c0141f" /><stop offset="1" stopColor="#7a0d14" />
            </linearGradient>
            <radialGradient id="rift-moon" cx=".4" cy=".35"><stop offset="0" stopColor="#ff7a6a" /><stop offset=".6" stopColor="#d71f2a" /><stop offset="1" stopColor="#8d0b14" /></radialGradient>
            <radialGradient id="rift-moonglow"><stop offset="0" stopColor="#ff5a4a" stopOpacity=".6" /><stop offset="1" stopColor="#ff2a3d" stopOpacity="0" /></radialGradient>
            <linearGradient id="rift-ground" x1="0" y1="404" x2="0" y2="500" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#050102" /><stop offset=".45" stopColor="#0c0205" /><stop offset="1" stopColor="#3a060d" /></linearGradient>
            <filter id="rift-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
            <filter id="rift-blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
            <linearGradient id="rift-fade" gradientUnits="userSpaceOnUse" x1="0" y1="500" x2="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity=".12" />
            </linearGradient>
            <mask id="rift-mask" maskUnits="userSpaceOnUse" x="-200" y="0" width="1400" height="500"><rect x="-200" y="0" width="1400" height="500" fill="url(#rift-fade)" /></mask>
            <filter id="rift-ripple" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves="2" seed="4" result="n">
                <animate attributeName="baseFrequency" dur="11s" values="0.006 0.05;0.011 0.075;0.006 0.05" repeatCount="indefinite" />
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
              <feGaussianBlur in="d" stdDeviation="1.1" result="b" />
              <feColorMatrix in="b" type="matrix" values="0.9 0.1 0.05 0 0  0.05 0.45 0.1 0 0  0.08 0.15 0.55 0 0  0 0 0 1 0" />
            </filter>
          </defs>
          <World p={p} />
          {/* reflection: the same world mirrored about the horizon, rippled and faded */}
          <g transform="translate(0 1000) scale(1 -1)" mask="url(#rift-mask)" filter="url(#rift-ripple)" opacity=".9"><World p={p} /></g>
          <rect y="498" width="1000" height="4" fill="#ff5a5a" opacity=".5" />
        </svg>

        {/* spores drift through the scene */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {SPORES.map((s, i) => (
            <span key={i} className="absolute rounded-full" style={{ left: `${s.left}%`, bottom: "-10px", width: s.size, height: s.size, background: "#ffd4c8", opacity: s.o, boxShadow: "0 0 8px #ff5a4a", animation: `sporeRise ${s.dur}s linear ${s.delay}s infinite` }} />
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 top-[12%] text-center px-6 pointer-events-none">
        <AlphabetWall text="Chapter Six · The Rift" className="mb-3" />
        <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: "'Abril Fatface', var(--serif)", fontWeight: 400, textTransform: "uppercase", lineHeight: 1.05, color: "#fff1ea", textShadow: "0 2px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.6), 0 0 34px rgba(255,42,61,.85)" }}>Welcome to the<br />Upside Down</h2>
      </div>
    </section>
  );
}
