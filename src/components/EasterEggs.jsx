import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Hidden doors. Type RUN for a power cut, ELEVEN for Eleven's nosebleed, or enter the Konami code for the Upside Down.
// (Typing into a text box is ignored, so the light wall and chatbot stay safe.)
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export default function EasterEggs() {
  const [egg, setEgg] = useState(null);
  const typed = useRef("");
  const keys = useRef([]);
  const timer = useRef(null);

  useEffect(() => {
    const trigger = (name, ms) => { setEgg(name); clearTimeout(timer.current); timer.current = setTimeout(() => setEgg(null), ms); };
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      keys.current = [...keys.current, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
      if (keys.current.join() === KONAMI.join()) { keys.current = []; window.dispatchEvent(new Event("upside:toggle")); return; }
      if (e.key.length === 1) {
        typed.current = (typed.current + e.key.toLowerCase()).slice(-8);
        if (typed.current.endsWith("run")) { typed.current = ""; trigger("run", 4200); }
        else if (typed.current.endsWith("eleven")) { typed.current = ""; trigger("eleven", 5200); }
      }
    };
    const onEgg = (e) => trigger(e.detail, e.detail === "run" ? 4200 : 5200);
    window.addEventListener("keydown", onKey);
    window.addEventListener("egg", onEgg);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("egg", onEgg); clearTimeout(timer.current); };
  }, []);

  return (
    <AnimatePresence>
      {egg === "run" && (
        <motion.div key="run" className="egg egg-run" aria-live="assertive" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.15, 1, 0.4, 1, 1, 1, 1, 0.9] }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 3.6, times: [0, 0.04, 0.08, 0.14, 0.2, 0.26, 0.5, 0.75, 0.9, 1] }}>
          <span>RUN.</span>
        </motion.div>
      )}
      {egg === "eleven" && (
        <motion.div key="eleven" className="egg egg-eleven" aria-live="assertive" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="egg-vignette" />
          <motion.i className="drip" style={{ left: "47%" }} initial={{ height: 0 }} animate={{ height: [0, 120, 150] }} transition={{ duration: 3.5, ease: "easeOut" }} />
          <motion.i className="drip" style={{ left: "52%", width: 6 }} initial={{ height: 0 }} animate={{ height: [0, 70, 90] }} transition={{ duration: 3, delay: 0.5, ease: "easeOut" }} />
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>Friends don't lie.</motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
