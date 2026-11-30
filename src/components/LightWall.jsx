import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FaEnvelope } from "react-icons/fa";
import { profile } from "../data/content";

// Joyce's wall: type a message and the bulbs light up one letter at a time to spell it.
const ROWS = ["ABCDEFGHI", "JKLMNOPQR", "STUVWXYZ"];
const COLORS = ["#ff3b4d", "#ffb347", "#35e0e6", "#ff6fae", "#5aa7ff", "#fff1a8", "#7dff7a"];
const PRESETS = ["RUN", "HELLO", "HIRE ME", "RIGHT HERE"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function Bulb({ ch, color, on }) {
  return (
    <div className="lw-cell">
      <svg className="lw-wire" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 2 Q50 17 102 2" fill="none" stroke="#3b5a42" strokeWidth="2.4" vectorEffect="non-scaling-stroke" /></svg>
      <span className={`lw-bulb ${on ? "on" : ""}`} style={{ "--c": color }} />
      <span className="lw-letter">{ch}</span>
    </div>
  );
}

export default function LightWall() {
  const [text, setText] = useState("");
  const [active, setActive] = useState(null);
  const [spelled, setSpelled] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const run = useRef(0);

  useEffect(() => () => { run.current += 1; }, []);

  const spell = useCallback(async (raw) => {
    const msg = raw.toUpperCase().replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (!msg || busy) return;
    const my = ++run.current;
    setBusy(true); setSpelled(""); setSent("");
    for (const ch of msg) {
      if (my !== run.current) return;
      if (ch === " ") { setSpelled((s) => s + " "); await sleep(520); continue; }
      setActive(ch); setSpelled((s) => s + ch);
      await sleep(620);
      setActive(null);
      await sleep(170);
    }
    if (my !== run.current) return;
    setBusy(false); setSent(msg);
    // some words do more than light the bulbs
    await sleep(500);
    if (my !== run.current) return;
    if (msg === "RUN") window.dispatchEvent(new CustomEvent("egg", { detail: "run" }));
    else if (msg === "ELEVEN") window.dispatchEvent(new CustomEvent("egg", { detail: "eleven" }));
    else if (msg === "UPSIDE DOWN") window.dispatchEvent(new Event("upside:toggle"));
  }, [busy]);

  let n = 0;
  return (
    <section id="home-wall" className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-24 text-center">
      <div className="file-code">Bonus · The wall</div>
      <h2 className="text-3xl sm:text-5xl">Talk to me through the lights</h2>
      <p className="muted mt-3 max-w-md mx-auto">Type a message and watch the bulbs spell it out, like Joyce's wall.</p>

      <div className="lw-wall mt-8" role="img" aria-label={spelled ? `The lights spell ${spelled}` : "A wall of lights, A to Z"}>
        {ROWS.map((row) => (
          <div key={row} className="lw-row">
            {row.split("").map((ch) => <Bulb key={ch} ch={ch} color={COLORS[n++ % COLORS.length]} on={active === ch} />)}
          </div>
        ))}
        <div className="lw-spelled" aria-live="polite">{spelled || " "}<span className="lw-caret" /></div>
      </div>

      <form className="mt-6 flex flex-wrap gap-3 justify-center" onSubmit={(e) => { e.preventDefault(); spell(text); }}>
        <input className="lw-input" value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder="Type ELEVEN for a surprise" aria-label="Message for the lights" disabled={busy} />
        <button className="btn btn-primary" type="submit" disabled={busy || !text.trim()}>{busy ? "Spelling…" : "Light it up"}</button>
      </form>
      <div className="flex flex-wrap gap-2 justify-center mt-4">
        {PRESETS.map((p) => <button key={p} className="chip" style={{ cursor: "pointer" }} disabled={busy} onClick={() => { setText(p); spell(p); }}>{p}</button>)}
      </div>

      <p className="muted mt-5 text-sm" style={{ fontFamily: "var(--mono)", fontSize: 16, letterSpacing: ".06em" }}>Type ELEVEN for a surprise.</p>

      {sent && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <a className="btn" href={`mailto:${profile.email}?subject=${encodeURIComponent("A message from the wall")}&body=${encodeURIComponent(`The lights spelled: ${sent}\n\n`)}`}><FaEnvelope size={13} /> Send this to Swetha</a>
        </motion.div>
      )}
    </section>
  );
}
