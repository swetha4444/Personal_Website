import React, { lazy, Suspense, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

const PortraitScene = lazy(() => import("./PortraitScene"));
const MODEL = process.env.PUBLIC_URL + "/models/swetha.glb";

// Dungeons & Dragons character card with a portrait. Click the d20 to roll it.
const STATS = [["STR", 9], ["DEX", 14], ["CON", 13], ["INT", 20], ["WIS", 17], ["CHA", 15]];
const mod = (n) => { const m = Math.floor((n - 10) / 2); return m >= 0 ? `+${m}` : `${m}`; };
const GOLD = "#c9a24a";
const serif = "'Abril Fatface', var(--serif)";
const mono = { fontFamily: "var(--mono)" };

function D20({ value, rolling }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" style={{ filter: `drop-shadow(0 0 ${rolling ? 12 : 7}px rgba(255,42,61,.8))` }} aria-hidden="true">
      <defs>
        <linearGradient id="d20-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d4202c" /><stop offset="1" stopColor="#5a060e" /></linearGradient>
      </defs>
      <polygon points="50,3 93,27 93,73 50,97 7,73 7,27" fill="url(#d20-g)" stroke={GOLD} strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="50,19 80,68 20,68" fill="rgba(0,0,0,.22)" stroke={GOLD} strokeWidth="1.4" strokeLinejoin="round" />
      <g stroke={GOLD} strokeWidth="1.2" strokeOpacity=".8">
        <line x1="50" y1="3" x2="50" y2="19" /><line x1="93" y1="27" x2="80" y2="68" /><line x1="7" y1="27" x2="20" y2="68" />
        <line x1="93" y1="73" x2="80" y2="68" /><line x1="7" y1="73" x2="20" y2="68" /><line x1="50" y1="97" x2="50" y2="68" />
      </g>
      <text x="50" y="58" textAnchor="middle" fontSize={value > 9 ? 25 : 28} fill="#fff1d6" style={{ fontFamily: serif }}>{value}</text>
    </svg>
  );
}

export default function CharacterCard({ photo, alt, name }) {
  const [value, setValue] = useState(20);
  const [rolling, setRolling] = useState(false);
  const [note, setNote] = useState("");
  const [model, setModel] = useState(false);
  const [touched, setTouched] = useState(false);
  const controls = useAnimationControls();
  const busy = useRef(false);

  const roll = async () => {
    if (busy.current) return;
    busy.current = true; setRolling(true); setNote("");
    const tick = setInterval(() => setValue(1 + Math.floor(Math.random() * 20)), 70);
    await controls.start({ rotate: [0, 200, 420, 720], scale: [1, 1.25, 1.1, 1], transition: { duration: 0.95, ease: "easeOut" } });
    clearInterval(tick);
    const v = 1 + Math.floor(Math.random() * 20);
    setValue(v); setRolling(false);
    setNote(v === 20 ? "NATURAL 20!" : v === 1 ? "CRITICAL FAIL" : v >= 15 ? "SUCCESS" : "ROLL AGAIN");
    busy.current = false;
  };

  return (
    <div className="relative select-none" style={{ aspectRatio: "0.64" }}>
      <div className="absolute inset-0" style={{
        borderRadius: 12,
        background: "linear-gradient(160deg,#2d1b12 0%,#1a0e09 55%,#100806 100%)",
        boxShadow: "0 22px 44px -12px rgba(0,0,0,.95), 0 0 0 3px #6e0b16, 0 0 0 4px #1a0204, inset 0 0 40px rgba(0,0,0,.6)",
      }}>
        {/* inner gold rule */}
        <div className="absolute pointer-events-none" style={{ inset: 7, borderRadius: 8, border: `1px solid ${GOLD}`, opacity: 0.55 }} />
        {["left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3"].map((c) => <span key={c} className={`absolute ${c}`} style={{ color: GOLD, fontSize: 9, opacity: 0.8 }}>◆</span>)}

        <div className="absolute inset-0 flex flex-col" style={{ padding: "6% 7% 5%" }}>
          <div className="text-center" style={{ ...mono, color: GOLD, letterSpacing: ".3em", fontSize: "clamp(9px,.8vw + 5px,13px)" }}>★ CHARACTER ★</div>

          {/* portrait */}
          <div className="relative" style={{ aspectRatio: "1 / 0.86", margin: "21% 0 3%", border: `2px solid ${GOLD}`, borderRadius: 6, boxShadow: "0 0 0 3px #1a0e09, 0 0 0 4px rgba(201,162,74,.5), inset 0 0 18px #000" }}>
            <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: 4 }}>
              <img src={photo} alt={alt} className="absolute inset-0 w-full h-full object-cover" style={{ visibility: model ? "hidden" : "visible", objectPosition: "50% 12%", transform: "scale(1.55)", transformOrigin: "52% 24%", filter: "sepia(.4) saturate(1.25) contrast(1.1) brightness(.95)" }} />
              <div className="absolute inset-0" style={{ opacity: model ? 1 : 0, transition: "opacity .6s", background: "radial-gradient(ellipse at 50% 30%, #4a2a22, #150a08 75%)" }} />
              <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(255,42,61,.12), rgba(90,0,10,.3))", mixBlendMode: "multiply" }} />
              <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6))" }} />
            </div>
            {/* the model stands in front of the frame, head rising above it */}
            <div className="absolute" style={{ left: "-8%", right: "-8%", bottom: 0, height: "145%", opacity: model ? 1 : 0, transition: "opacity .6s" }}>
              <Suspense fallback={null}><PortraitScene url={MODEL} onReady={() => setModel(true)} onTouch={() => setTouched(true)} /></Suspense>
            </div>
              <div className="absolute pointer-events-none text-center" style={{ left: "50%", transform: "translateX(-50%)", padding: "2px 10px", borderRadius: 99, background: "rgba(0,0,0,.55)", border: "1px solid rgba(201,162,74,.5)", whiteSpace: "nowrap", bottom: "5%", zIndex: 2, opacity: model && !touched ? 0.85 : 0, transition: "opacity .5s", fontFamily: "var(--mono)", color: "#f6e7d2", letterSpacing: ".18em", fontSize: "clamp(8px,.7vw + 4px,11px)", textShadow: "0 0 6px #000" }}>← DRAG →</div>
          </div>
          <div className="text-center" style={{ fontFamily: serif, color: "#f6e7d2", fontSize: "clamp(13px,1.2vw + 5px,21px)", lineHeight: 1.05, textTransform: "uppercase", textShadow: "0 0 10px rgba(255,42,61,.5)", marginTop: "1%", marginBottom: "1%" }}>{name}</div>
          <div className="text-center" style={{ ...mono, color: "#e9d9bd", letterSpacing: ".12em", fontSize: "clamp(10px,.9vw + 5px,14px)" }}>AI ENGINEER · LVL 5</div>

          {/* ability scores */}
          <div className="grid grid-cols-6 gap-[3%]" style={{ marginTop: "3%" }}>
            {STATS.map(([k, v]) => (
              <div key={k} className="text-center" style={{ border: `1px solid ${GOLD}`, borderRadius: 4, background: "rgba(0,0,0,.35)", padding: "4% 0 3%" }}>
                <div style={{ ...mono, color: GOLD, fontSize: "clamp(8px,.7vw + 4px,11px)", lineHeight: 1 }}>{k}</div>
                <div style={{ fontFamily: serif, color: "#fff1d6", fontSize: "clamp(12px,1.1vw + 5px,18px)", lineHeight: 1.1 }}>{v}</div>
                <div style={{ ...mono, color: "#ff8a7a", fontSize: "clamp(8px,.7vw + 4px,11px)", lineHeight: 1 }}>{mod(v)}</div>
              </div>
            ))}
          </div>
          <div className="text-center" style={{ ...mono, color: note ? "#ffd27a" : "#b9a98a", textShadow: note === "NATURAL 20!" ? "0 0 8px #ff9a3d" : "none", fontSize: "clamp(9px,.8vw + 4px,12px)", letterSpacing: ".14em", marginTop: "3%", minHeight: "1.2em" }}>
            {note || "AC 17 · HP 120"}
          </div>
        </div>
      </div>

      {/* the d20 */}
      <button aria-label="Roll the d20" onClick={roll} className="absolute" style={{ right: "-11%", top: "-8%", width: "30%", aspectRatio: "1", background: "none", border: 0, padding: 0, cursor: "inherit" }}>
        <motion.div animate={controls} className="w-full h-full"><D20 value={value} rolling={rolling} /></motion.div>
      </button>
    </div>
  );
}
