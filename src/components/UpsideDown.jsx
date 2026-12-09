import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

// A switch for the Upside Down: the whole site turns cold and blue. Also flipped by the Konami code.
export default function UpsideDown() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem("upside") === "1"; } catch { return false; } });
  const [burst, setBurst] = useState(0);

  const set = useCallback((v) => {
    setOn(v); setBurst((b) => b + 1);
    try { localStorage.setItem("upside", v ? "1" : "0"); } catch {}
  }, []);

  useEffect(() => { document.documentElement.classList.toggle("upside", on); }, [on]);
  useEffect(() => {
    const f = () => set(!on);
    window.addEventListener("upside:toggle", f);
    return () => window.removeEventListener("upside:toggle", f);
  }, [on, set]);

  return (
    <>
      <button
        className="fixed bottom-28 left-4 sm:bottom-32 sm:left-6 z-50 btn"
        style={{ padding: "6px 12px" }}
        onClick={() => set(!on)}
        aria-pressed={on}
        title={on ? "Back to the real world" : "Flip into the Upside Down"}
      >
        <span aria-hidden="true" style={{ display: "inline-block", transform: on ? "rotate(180deg)" : "none", transition: "transform .6s" }}>⟲</span>
        <span className="hidden sm:inline">{on ? "Real world" : "Upside Down"}</span>
      </button>

      {/* the tint: a fixed sheet that recolours everything under it without affecting layout */}
      <div className={`upside-tint ${on ? "on" : ""}`} aria-hidden="true" />

      {/* a burst of static each time the worlds swap */}
      <AnimatePresence>
        {burst > 0 && (
          <motion.div key={burst} className="upside-static" aria-hidden="true" initial={{ opacity: 0.9 }} animate={{ opacity: [0.9, 0.2, 0.7, 0] }} transition={{ duration: 0.9 }} />
        )}
      </AnimatePresence>
    </>
  );
}
