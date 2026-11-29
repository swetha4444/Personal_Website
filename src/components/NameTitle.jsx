import React, { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

// Outlined 80s title lettering. S, T, R, A, N, E, H are outline paths from the "Stranger Things Part 3 - boxes"
// CodePen by rob2; W and D are drawn here to match their proportions (cap height ~110, baseline y = 404.63).
const BASE1 = 404.63;
const GLYPHS = {
  S: { base: 551.6, d: "m892.84 479.29-13.44-4.16c-8.96-2.88-14.08-5.28-14.08-12 0-6.24 5.76-11.2 14.88-11.2 11.52 0 22.56 7.84 30.08 22.56l4.48-0.64-3.36-33.92c-2.88 1.6-5.28 2.56-7.52 2.56-8.8 0-19.52-3.2-32.16-3.2-25.92 0-40.64 13.76-40.64 33.28 0 15.52 8.8 26.64 26.56 32.4l12.8 4.16c12.8 4.16 20.8 5.76 20.8 16.16 0 8.8-7.36 14.24-21.28 14.24-19.84 0-32.96-11.68-36.32-32.8l-4.32 0.16 2.72 45.12c3.2-2.24 5.76-3.36 8.96-3.36 6.24 0 17.12 3.84 33.28 3.84 31.68 0 51.36-16.16 51.36-38.88 0-19.04-11.52-27.6-32.8-34.32z" },
  T: { base: 406.53, d: "m288.34 406.53h50.96v-4.48c-8.8-0.48-10.237-5.7639-9.92-18.56v-80.68h2.08c14.56 0 24 9.6403 28.8 25l4.48-0.8-5.7119-28.349-1.6927-6.7984c-26.363-0.11171-52.492-0.0526-79.715-0.0526-2.5019 0-4.2045-4e-3 -7.5712-0.0656l-0.43658 2.3619-6.5522 32.904 4.48 0.8c4.8-15.36 14.24-25 28.8-25h2.08v80.68c0 12.32-0.96 17.92-10.08 18.56z" },
  R: { base: BASE1, d: "m366.76 404.63h46.32v-4.48c-7.36-1.28-7.68-5.92-7.68-16.48v-28.32l6.08-1.92c15.52 15.84 22.08 34.24 22.08 40.16 0 3.2-1.44 4.8-5.44 6.56v4.48h49.76v-4.48c-6.56-0.96-8.64-6.56-12.32-15.68-7.04-17.28-14.4-31.52-24.16-42.24 14.4-8.64 21.6-20 21.6-31.2 0-11.84-7.68-17.12-23.2-17.12h-73.04v4.48c7.36 1.28 7.68 5.92 7.68 16.48v68.8c0 10.56-0.32 15.2-7.68 16.48zm38.64-61.44v-29.92c0-6.08 0.32-8.8 11.04-8.8 9.44 0 13.92 3.52 13.92 11.68 0 11.04-8.8 23.52-24.96 27.04z" },
  A: { base: BASE1, d: "m506.84 308.71-24.64 71.44c-4 11.04-6.72 18.08-16.48 20v4.48h36.16v-4.48c-5.44 0-8.32-2.56-8.32-7.52 0-2.56 0.8-6.24 2.4-10.88l6.24-17.6c22.88 1.44 37.12 14.08 37.12 27.04 0 5.28-2.4 8-8.16 8.96v4.48h54.56v-4.48c-6.88-0.32-9.12-5.76-12.64-16l-24.32-75.44c-0.48-1.6-0.96-3.2-0.96-5.12 0-1.76 1.44-3.68 4.32-4.8v-4.48h-48.64v4.48c3.04 1.28 4.32 2.88 4.32 5.28 0 1.44-0.32 3.04-0.96 4.64zm-0.32 43.76 11.2-34.32 11.68 42c-6.56-4.32-13.92-6.72-22.88-7.68z" },
  N: { base: BASE1, d: "m596.28 315.27v68.5c0 10.56-0.32 15.2-7.68 16.48v4.48h31.36v-4.48c-9.28-0.64-10.08-6.56-10.08-18.56v-67.38l58.56 69.3v3.68c0 8.96-1.12 12.64-9.92 12.96v4.48h31.36v-4.48c-7.36-1.28-7.68-5.92-7.68-16.48v-68.5c0-10.56 0.32-15.2 7.68-16.48v-4.48h-29.12v4.48c7.36 1.28 7.68 5.92 7.68 16.48v16.32l-20.64-22.88c-1.92-2.08-2.88-4.48-2.88-5.6 0-1.6 1.12-3.2 3.68-4.32v-4.48h-60v4.48c7.36 1.28 7.68 5.92 7.68 16.48z" },
  E: { base: BASE1, d: "m814.78 404.63h83.92c2.88 0 5.6 0 8.48 1.76l13.6-43.52-4.16-1.28c-10.56 21.92-23.68 32.32-41.28 32.32-11.52 0-13.276-3.8583-13.92-15.2v-35.2h8.16c13.28 0 18.72 5.44 22.72 18.72l3.2-1.28-6.88-40.8h-3.2c-1.28 10.72-4.96 12.32-15.04 12.32h-8.96v-11.04c0-9.12 1.28-16.24 11.04-16.24 17.28 0 29.44 8 35.84 23.68l4.16-0.96-8.96-36.8c-1.76 2.24-4.8 3.2-9.12 3.2h-79.6v4.48c7.36 1.28 7.68 9.5197 7.68 20.08v64.8c0 10.56-0.32 15.2-7.68 16.48z" },
  H: { base: 551.95, d: "m477.1 482.15h27.04v48.84c0 10.56-0.32 15.2-7.68 16.48v4.48h48.32v-4.48c-7.36-1.28-7.68-5.92-7.68-16.48v-68.2c0-10.56 0.32-15.2 7.68-16.48v-4.48h-48.32v4.48c7.36 1.28 7.68 5.92 7.68 16.48v8.32h-27.04v-8.32c0-10.56 0.32-15.2 7.68-16.48v-4.48h-48.32v4.48c7.36 1.28 7.68 5.92 7.68 16.48v68.2c0 10.56-0.32 15.2-7.68 16.48v4.48h48.32v-4.48c-7.36-1.28-7.68-5.92-7.68-16.48z" },
  // drawn to match: slab serifs with bracketed stem, round bowl and counter
  D: { base: BASE1, d: "M0 404.63H62C98 404.63 118 382 118 349.5C118 317 98 294.28 62 294.28H0v4.48c7.36 1.28 7.68 5.92 7.68 16.48V384.04c0 10.56-.32 15.2-7.68 16.48zM38.64 322H60C84 322 96 334 96 349.5C96 365 84 377 60 377H38.64z" },
};
// W: two overlapping V's (thick downstrokes, thin upstrokes) with top slab serifs; stroked then masked to the outer outline.
const W_SHAPES = [
  "M0 294.28H46V299H0z", "M58 294.28H104V299H58z", "M116 294.28H162V299H116z",
  "M8 299L34 299L68 404.63L48 404.63Z", "M54 404.63L68 404.63L90 299L76 299Z",
  "M72 299L98 299L116 404.63L96 404.63Z", "M100 404.63L114 404.63L152 299L138 299Z",
];

const LINES = ["SWETHA", "SASEENDRAN"];
const GAP = 15, CAP = 112, LINE_GAP = 40, PAD = 14, SW = 4.6, RED = "#f2321f", FILL = "#4a050c";
const ease = [0.22, 1, 0.36, 1];

function Letter({ ch, stroke, delay }) {
  const draw = { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: 1.1, delay, ease } };
  if (ch === "W") {
    return (
      <g>
        <mask id="nt-w-mask" maskUnits="userSpaceOnUse" x="-20" y="270" width="220" height="160">
          <rect x="-20" y="270" width="220" height="160" fill="white" />
          <g fill="black">{W_SHAPES.map((d) => <path key={d} d={d} />)}</g>
        </mask>
        <g fill={FILL}>{W_SHAPES.map((d) => <path key={d} d={d} />)}</g>
        <g mask="url(#nt-w-mask)" fill="none" stroke={stroke} strokeWidth={SW * 2} strokeLinejoin="round">
          {W_SHAPES.map((d) => <motion.path key={d} d={d} {...draw} />)}
        </g>
      </g>
    );
  }
  return <motion.path d={GLYPHS[ch].d} fill={FILL} fillRule="evenodd" stroke={stroke} strokeWidth={SW} strokeLinejoin="round" {...draw} />;
}

export default function NameTitle({ className = "" }) {
  const measure = useRef(null);
  const [boxes, setBoxes] = useState(null);

  // measure each glyph once so spacing is exact
  useLayoutEffect(() => {
    const out = {};
    measure.current?.querySelectorAll("[data-ch]").forEach((g) => {
      const b = g.getBBox();
      out[g.dataset.ch] = { x: b.x, w: b.width };
    });
    if (Object.keys(out).length) setBoxes(out);
  }, []);

  const letters = [...new Set(LINES.join("").split(""))];
  let layout = null;
  if (boxes) {
    const widths = LINES.map((l) => l.split("").reduce((s, c) => s + boxes[c].w, 0) + GAP * (l.length - 1));
    const W = Math.max(...widths);
    const y1 = PAD + 30 + CAP;
    const y2 = y1 + LINE_GAP + CAP;
    let n = 0;
    const lines = LINES.map((l, li) => {
      let x = PAD + (W - widths[li]) / 2;
      return l.split("").map((c) => {
        const item = { c, x, y: li ? y2 : y1, i: n++ };
        x += boxes[c].w + GAP;
        return item;
      });
    });
    layout = { W, y1, y2, lines, w1: widths[0], height: y2 + 48 };
  }

  return (
    <div className={className}>
      <svg ref={measure} width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        {letters.map((ch) => (
          <g key={ch} data-ch={ch}>
            {ch === "W" ? W_SHAPES.map((d) => <path key={d} d={d} />) : <path d={GLYPHS[ch].d} />}
          </g>
        ))}
      </svg>
      {layout && (
        <svg
          viewBox={`0 0 ${layout.W + PAD * 2} ${layout.height}`}
          className="w-full block"
          colorInterpolationFilters="sRGB"
          role="img"
          aria-label="Swetha Saseendran"
        >
          <defs>
            {/* Cloud-lit, flickering neon: a noise texture varies the opacity, the bright parts bloom and flicker. */}
            <filter id="nt-strangify" x="-10%" y="-20%" width="120%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="1" seed="46" />
              <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.85 0.4" />
              <feComposite operator="in" in="SourceGraphic" result="intermediate-1" />
              <feComponentTransfer>
                <feFuncA type="table" tableValues="0 0 0 0 1 1 1" />
              </feComponentTransfer>
              <feGaussianBlur stdDeviation="2.4" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="1">
                  <animate attributeName="slope" values="1.8;1.5;1.2;1;1;1.7;0.2;1.7;0.9;1;0.9;1;1;1;1.3;0.8;0.2;1;0.9;1;1;1;1" dur="5s" repeatCount="indefinite" />
                </feFuncA>
              </feComponentTransfer>
              <feComposite operator="over" in2="intermediate-1" />
            </filter>
          </defs>

          <g filter="url(#nt-strangify)">
          {/* title-card boxes: top box grows from the centre, side boxes grow outward after it */}
          <motion.rect x={PAD} y={PAD} width={layout.W} height={12} rx={2} fill="none" stroke={RED} strokeWidth={3}
            style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, ease }} />
          <motion.rect x={PAD} y={layout.y1 - CAP + 10} width={(layout.W - layout.w1) / 2 - 18} height={12} rx={2} fill="none" stroke={RED} strokeWidth={3}
            style={{ transformBox: "fill-box", transformOrigin: "100% 50%" }}
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.75, delay: 1.75, ease: "easeOut" }} />
          <motion.rect x={PAD + (layout.W + layout.w1) / 2 + 18} y={layout.y1 - CAP + 10} width={(layout.W - layout.w1) / 2 - 18} height={12} rx={2} fill="none" stroke={RED} strokeWidth={3}
            style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.75, delay: 1.75, ease: "easeOut" }} />
          <motion.rect x={PAD} y={layout.y2 + 28} width={layout.W} height={12} rx={2} fill="none" stroke={RED} strokeWidth={3}
            style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 1.2, ease }} />

          {layout.lines.flat().map(({ c, x, y, i }) => (
            <g key={i} transform={`translate(${x - boxes[c].x} ${y - GLYPHS[c === "W" ? "R" : c].base})`}>
              <Letter ch={c} stroke={RED} delay={0.5 + i * 0.09} />
            </g>
          ))}
          </g>
        </svg>
      )}
    </div>
  );
}
