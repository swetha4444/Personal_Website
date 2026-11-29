import React from "react";

// Procedural, organic vines: tapered branching tendrils with thorns, curled tips, a wet highlight,
// glowing veins that pulse, and pods at the tips. Generated once with a seeded RNG, animated with CSS.

const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const f1 = (n) => n.toFixed(1);

// Grow one tendril (and its side branches) from (x0, y0) heading `ang`; `target` is the direction it leans toward.
function grow(x0, y0, ang, len, w0, depth, r, target, out) {
  const ds = 6, n = Math.max(6, Math.floor(len / ds));
  const fa = 0.05 + r() * 0.07, fb = 0.13 + r() * 0.1, aa = 0.05 + r() * 0.07, ab = 0.03 + r() * 0.05;
  const pa = r() * 6.28, pb = r() * 6.28;
  const curl = depth > 0 ? (r() < 0.5 ? -1 : 1) : r() < 0.5 ? -1 : 1;
  let x = x0, y = y0, a = ang;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push({ x, y, w: Math.max(0.7, w0 * Math.pow(1 - t, 0.75) + 0.5) });
    a += Math.sin(i * fa + pa) * aa + Math.sin(i * fb + pb) * ab + Math.sin(target - a) * 0.02 + curl * Math.pow(t, 3) * 0.24;
    x += Math.cos(a) * ds; y += Math.sin(a) * ds;
    if (depth < 2 && i > 3 && i < n - 4 && r() < 0.075 - depth * 0.025) {
      const side = r() < 0.5 ? -1 : 1;
      grow(x, y, a + side * (0.55 + r() * 0.6), len * (0.28 + r() * 0.3) * (1 - t), w0 * 0.5, depth + 1, r, target, out);
    }
  }
  out.push({ pts, depth });
}

function shape(pts, depth) {
  const L = [], R = [], H = [], thorns = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], pr = pts[Math.max(i - 1, 0)];
    const dx = q.x - pr.x, dy = q.y - pr.y, m = Math.hypot(dx, dy) || 1;
    const nx = -dy / m, ny = dx / m, tx = dx / m, ty = dy / m;
    L.push([p.x + (nx * p.w) / 2, p.y + (ny * p.w) / 2]);
    R.push([p.x - (nx * p.w) / 2, p.y - (ny * p.w) / 2]);
    H.push([p.x + nx * p.w * 0.2, p.y + ny * p.w * 0.2]);
    if (depth === 0 && i > 2 && i < pts.length - 3 && i % 5 === 0) {
      const s = i % 10 === 0 ? 1 : -1, b = p.w * 0.4;
      thorns.push(`M${f1(p.x + nx * s * b)} ${f1(p.y + ny * s * b)}L${f1(p.x + nx * s * (b + 5) + tx * 4)} ${f1(p.y + ny * s * (b + 5) + ty * 4)}L${f1(p.x + nx * s * b + tx * 6)} ${f1(p.y + ny * s * b + ty * 6)}Z`);
    }
  });
  const pairs = (arr) => arr.map((c) => `${f1(c[0])} ${f1(c[1])}`).join("L");
  return {
    body: `M${pairs(L)}L${pairs(R.slice().reverse())}Z${thorns.join("")}`,
    hl: `M${pairs(H)}`,
    center: `M${pairs(pts.map((p) => [p.x, p.y]))}`,
    tip: pts[pts.length - 1],
  };
}

function makeVines(specs, seed) {
  const r = rng(seed);
  return specs.map((sp, k) => {
    const out = [];
    grow(sp.x, sp.y, sp.ang, sp.len(r), sp.w, 0, r, sp.target, out);
    return { branches: out.map((b) => ({ ...shape(b.pts, b.depth), depth: b.depth })), delay: sp.delay ?? r() * 1.6, sway: 6 + r() * 5, k };
  });
}

const DOWN = Math.PI / 2, UP = -Math.PI / 2;
const TOP = makeVines(
  Array.from({ length: 10 }, (_, i) => ({ x: 50 + i * 118 + ((i * 37) % 40) - 20, y: -8, ang: DOWN + (((i * 53) % 30) - 15) / 100, target: DOWN, w: 11 + (i % 3) * 2, len: (r) => 55 + r() * 95 })), 7);
const BOT_L = makeVines(
  Array.from({ length: 4 }, (_, i) => ({ x: 14 + i * 26, y: 608, ang: UP + 0.28 - i * 0.05, target: UP + 0.25, w: 16 - i * 2, len: (r) => 130 + r() * 130 })), 19);
const BOT_R = makeVines(
  Array.from({ length: 4 }, (_, i) => ({ x: 286 - i * 26, y: 608, ang: UP - 0.28 + i * 0.05, target: UP - 0.25, w: 16 - i * 2, len: (r) => 130 + r() * 130 })), 31);

function Vine({ v, origin }) {
  return (
    <g style={{ transformBox: "fill-box", transformOrigin: origin, animation: `vineGrow 3s cubic-bezier(.2,.7,.2,1) ${v.delay}s both` }}>
      <g className="vine-sway" style={{ transformBox: "fill-box", transformOrigin: origin, animationDuration: `${v.sway}s`, animationDelay: `${-v.delay * 2}s` }}>
        {v.branches.map((b, i) => (
          <g key={i}>
            <path d={b.body} fill="#14030a" stroke="rgba(255,70,70,.45)" strokeWidth=".8" strokeLinejoin="round" />
            <path d={b.hl} fill="none" stroke="rgba(255,130,110,.3)" strokeWidth=".9" strokeLinecap="round" />
            <path d={b.center} className="vein" style={{ animationDelay: `${(i * 0.37) % 2}s` }} />
            {b.depth > 0 && i % 2 === 0 && <circle className="pod" cx={b.tip.x} cy={b.tip.y} r={3 + (i % 3)} fill="#ff4a4a" style={{ animationDelay: `${(i * 0.5) % 2.4}s` }} />}
          </g>
        ))}
      </g>
    </g>
  );
}

const glow = { filter: "drop-shadow(0 0 4px rgba(255,42,61,.4))", zIndex: 5, opacity: 0.62 };

export default function Vines() {
  return (
    <>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMin slice" className="fixed top-0 left-0 w-full pointer-events-none" style={{ height: "min(20vh, 190px)", ...glow }} aria-hidden="true">
        {TOP.map((v) => <Vine key={v.k} v={v} origin="50% 0%" />)}
      </svg>
      <svg viewBox="0 0 300 600" preserveAspectRatio="xMinYMax slice" className="fixed bottom-0 left-0 pointer-events-none" style={{ width: "min(30vw, 300px)", height: "min(36vh, 360px)", ...glow }} aria-hidden="true">
        {BOT_L.map((v) => <Vine key={v.k} v={v} origin="50% 100%" />)}
      </svg>
      <svg viewBox="0 0 300 600" preserveAspectRatio="xMaxYMax slice" className="fixed bottom-0 right-0 pointer-events-none" style={{ width: "min(30vw, 300px)", height: "min(36vh, 360px)", ...glow }} aria-hidden="true">
        {BOT_R.map((v) => <Vine key={v.k} v={v} origin="50% 100%" />)}
      </svg>
    </>
  );
}
