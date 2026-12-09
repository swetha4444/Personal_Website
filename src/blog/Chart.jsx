import React from "react";
import { motion } from "framer-motion";

// Small charts for blog posts. A post writes one as a fenced block tagged `chart` that holds JSON, for example:
//   {"type":"bars","title":"...","caption":"...","max":53,"items":[{"label":"v1","value":41,"note":"2.8 s"}]}
// Types: bars, stack, funnel, flow, heat, tiles, scatter.
const TONE = { amber: "#ffc46b", red: "#ff5a4d", teal: "#2de2e6", cream: "#e9dcc3", dim: "#7a6a62", green: "#8ee07a" };
const col = (c) => TONE[c] || c || TONE.amber;
const view = { once: true, margin: "-40px" };

function Bars({ d }) {
  const max = d.max || Math.max(...d.items.map((i) => i.value));
  return (
    <div className="chart-bars">
      {d.items.map((it, k) => (
        <div className="chart-row" key={it.label}>
          <div className="chart-label">{it.label}</div>
          <div className="chart-track">
            <motion.div className="chart-fill" style={{ background: col(it.color || (d.highlight === k ? "amber" : "red")), opacity: d.highlight === undefined || d.highlight === k ? 1 : 0.78 }}
              initial={{ width: 0 }} whileInView={{ width: `${(it.value / max) * 100}%` }} viewport={view} transition={{ duration: 0.9, delay: k * 0.07, ease: "easeOut" }} />
            <span className="chart-value">{it.value}{d.unit || ""}</span>
          </div>
          {it.note && <div className="chart-note">{it.note}</div>}
        </div>
      ))}
    </div>
  );
}

function Stack({ d }) {
  const total = d.items.reduce((s, i) => s + i.value, 0);
  return (
    <div>
      <div className="chart-stack">
        {d.items.map((it, k) => (
          <motion.div key={it.label} style={{ background: col(it.color), flexBasis: 0 }} initial={{ flexGrow: 0 }} whileInView={{ flexGrow: it.value }} viewport={view} transition={{ duration: 0.9, delay: k * 0.1 }}>
            <span>{it.value}</span>
          </motion.div>
        ))}
      </div>
      <div className="chart-legend">
        {d.items.map((it) => (
          <span key={it.label}><i style={{ background: col(it.color) }} />{it.label} <b>{Math.round((it.value / total) * 100)}%</b>{it.note ? ` · ${it.note}` : ""}</span>
        ))}
      </div>
    </div>
  );
}

function Funnel({ d }) {
  return (
    <div className="chart-funnel">
      {d.items.map((it, k) => (
        <motion.div key={it.label} className="chart-step" style={{ background: `linear-gradient(90deg, ${col(it.color || "red")}, rgba(255,90,77,.25))` }}
          initial={{ width: "8%" }} whileInView={{ width: `${it.pct}%` }} viewport={view} transition={{ duration: 0.8, delay: k * 0.12 }}>
          <b>{it.value}</b> <span>{it.label}</span>
        </motion.div>
      ))}
    </div>
  );
}

function Flow({ d }) {
  return (
    <div className="chart-flow">
      {d.steps.map((s, k) => (
        <React.Fragment key={s.label}>
          <motion.div className={`chart-node tone-${s.tone || "route"}`} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={{ delay: k * 0.07 }}>
            <b>{s.label}</b>
            {s.note && <small>{s.note}</small>}
          </motion.div>
          {k < d.steps.length - 1 && <span className="chart-arrow" aria-hidden="true">›</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function Heat({ d }) {
  return (
    <div className="chart-heat" style={{ gridTemplateColumns: `minmax(120px, 1.7fr) repeat(${d.cols.length}, 1fr)` }}>
      <div />
      {d.cols.map((c) => <div key={c} className="chart-hh">{c}</div>)}
      {d.rows.map((r) => (
        <React.Fragment key={r.label}>
          <div className="chart-rl">{r.label} <small>({r.total})</small></div>
          {r.values.map((v, k) => {
            const p = v / r.total;
            return <div key={k} className="chart-cell" style={{ background: p >= 1 ? "rgba(142,224,122,.28)" : `rgba(255,90,77,${0.1 + (1 - p) * 0.55})`, color: p >= 1 ? "#cdf5c2" : "#ffd9d3" }}>{v}/{r.total}</div>;
          })}
        </React.Fragment>
      ))}
    </div>
  );
}

function Tiles({ d }) {
  return (
    <div className="chart-tiles">
      {d.items.map((it) => (
        <div key={it.label} className="chart-tile" style={{ borderColor: col(it.tone === "bad" ? "red" : "green") }}>
          <b style={{ color: col(it.tone === "bad" ? "red" : "green") }}>{it.value}</b>
          <span>{it.label}</span>
        </div>
      ))}
    </div>
  );
}

function Scatter({ d }) {
  const W = 520, H = 250, P = { l: 46, r: 18, t: 14, b: 40 };
  const xs = d.points.map((p) => p.x), ys = d.points.map((p) => p.y);
  const x0 = 0, x1 = Math.ceil(Math.max(...xs) * 1.1), y0 = d.yMin ?? Math.floor(Math.min(...ys) - 3), y1 = Math.ceil(Math.max(...ys) + 2);
  const X = (v) => P.l + ((v - x0) / (x1 - x0)) * (W - P.l - P.r), Y = (v) => H - P.b - ((v - y0) / (y1 - y0)) * (H - P.t - P.b);
  const yt = [y0, Math.round((y0 + y1) / 2), y1], xt = [x0, Math.round(x1 / 2), x1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={d.title}>
      {yt.map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={Y(t)} y2={Y(t)} stroke="rgba(201,162,74,.18)" /><text x={P.l - 8} y={Y(t) + 4} textAnchor="end">{t}</text></g>)}
      {xt.map((t) => <text key={t} x={X(t)} y={H - P.b + 16} textAnchor="middle">{t}</text>)}
      <text x={(W + P.l) / 2} y={H - 6} textAnchor="middle" className="ax">{d.xLabel}</text>
      <text transform={`translate(12 ${(H - P.b) / 2}) rotate(-90)`} textAnchor="middle" className="ax">{d.yLabel}</text>
      {d.points.map((p, k) => (
        <g key={p.label}>
          <motion.circle cx={X(p.x)} cy={Y(p.y)} fill={col(p.color || "amber")} initial={{ r: 0 }} whileInView={{ r: 7 }} viewport={view} transition={{ delay: k * 0.1 }} />
          <text x={X(p.x) + 11} y={Y(p.y) + 4 + (p.dy || 0)} className="pl">{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

const KINDS = { bars: Bars, stack: Stack, funnel: Funnel, flow: Flow, heat: Heat, tiles: Tiles, scatter: Scatter };

export default function Chart({ spec }) {
  let d;
  try { d = JSON.parse(spec); } catch (e) { return <pre><code>{spec}</code></pre>; }
  const Kind = KINDS[d.type];
  if (!Kind) return null;
  return (
    <figure className="chart">
      {d.title && <div className="chart-title">{d.title}</div>}
      <Kind d={d} />
      {d.caption && <figcaption>{d.caption}</figcaption>}
    </figure>
  );
}
