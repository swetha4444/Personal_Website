import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";

// Original 80s-style analog-synth arpeggio, generated live with the Web Audio API.
// public/music/theme.mp3 is used instead when present.
const CHORDS = [
  { root: 45, third: 3 },  // Am
  { root: 41, third: 4 },  // F
  { root: 48, third: 4 },  // C
  { root: 40, third: 4 },  // E
];
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const STEP = 0.165;

function createSynth() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.5);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 1100; filter.Q.value = 6;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 750;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();

  const delay = ctx.createDelay(1); delay.delayTime.value = STEP * 3;
  const fb = ctx.createGain(); fb.gain.value = 0.38;
  const wet = ctx.createGain(); wet.gain.value = 0.35;
  filter.connect(master);
  filter.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
  master.connect(ctx.destination);

  const note = (freq, t, dur, type, vol, dest) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  };

  let step = 0; let next = ctx.currentTime + 0.1;
  const tick = () => {
    while (next < ctx.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % CHORDS.length;
      const { root, third } = CHORDS[bar];
      const pattern = [0, 7, 12, 12 + third, 19, 12 + third, 12, 7];
      const i = step % 8;
      note(midi(root + 12 + pattern[i]), next, 0.28, "sawtooth", 0.16, filter);
      if (i === 0) {
        note(midi(root - 12), next, STEP * 8, "sine", 0.45, master);          // sub bass
        note(midi(root + 24), next, STEP * 8, "triangle", 0.05, filter);      // airy pad
        note(midi(root + 24 + third), next, STEP * 8, "triangle", 0.04, filter);
      }
      next += STEP; step += 1;
    }
  };
  tick();
  const timer = setInterval(tick, 100);

  return {
    ctx,
    stop() {
      clearInterval(timer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      setTimeout(() => { try { lfo.stop(); ctx.close(); } catch (e) { /* closed */ } }, 800);
    },
  };
}

const MUTED_KEY = "theme-muted";
const readMuted = () => { try { return sessionStorage.getItem(MUTED_KEY) === "1"; } catch (e) { return false; } };
const writeMuted = (v) => { try { sessionStorage.setItem(MUTED_KEY, v ? "1" : "0"); } catch (e) { /* storage unavailable */ } };

export default function MusicToggle() {
  const [on, setOn] = useState(false);
  const engine = useRef(null);
  const starting = useRef(false);

  const stop = useCallback(() => { engine.current?.stop(); engine.current = null; setOn(false); }, []);

  // Resolves true once sound is actually audible; false if the browser blocked autoplay.
  const start = useCallback(async () => {
    if (engine.current) return true;
    if (starting.current) return false;
    starting.current = true;
    try {
      try {
        const r = await fetch(process.env.PUBLIC_URL + "/music/theme.mp3", { method: "HEAD" });
        if (r.ok && (r.headers.get("content-type") || "").startsWith("audio")) {
          const a = new Audio(process.env.PUBLIC_URL + "/music/theme.mp3");
          a.loop = true; a.volume = 0.4;
          await a.play(); // rejects with NotAllowedError until the user has interacted
          engine.current = { stop() { a.pause(); } };
          return true;
        }
      } catch (e) {
        if (e && e.name === "NotAllowedError") return false;
      }
      const synth = createSynth();
      if (synth.ctx.state !== "running") { try { await synth.ctx.resume(); } catch (e) { /* blocked */ } }
      if (synth.ctx.state !== "running") { synth.stop(); return false; }
      engine.current = synth;
      return true;
    } finally {
      starting.current = false;
    }
  }, []);

  // Play by default; if autoplay is blocked, start on the first click / key / tap. User can stop it any time.
  useEffect(() => {
    if (readMuted()) return undefined;
    let cancelled = false;
    const events = ["pointerdown", "keydown", "touchend"];
    const onGesture = async () => {
      if (cancelled || readMuted()) return;
      if (await start()) { setOn(true); events.forEach((e) => window.removeEventListener(e, onGesture)); }
    };
    start().then((ok) => {
      if (cancelled) return;
      if (ok) setOn(true);
      else events.forEach((e) => window.addEventListener(e, onGesture));
    });
    return () => { cancelled = true; events.forEach((e) => window.removeEventListener(e, onGesture)); };
  }, [start]);

  useEffect(() => () => engine.current?.stop(), []);

  const toggle = async () => {
    if (on) { writeMuted(true); stop(); }
    else { writeMuted(false); if (await start()) setOn(true); }
  };

  return (
    <motion.button
      onClick={toggle}
      aria-label={on ? "Mute music" : "Play music"}
      aria-pressed={on}
      className="fixed bottom-6 left-6 z-50 btn"
      style={{ padding: "6px 14px" }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2 }}
      whileTap={{ scale: 0.94 }}
    >
      <span className={`eq ${on ? "on" : ""}`}><i /><i /><i /><i /></span>
      {on ? "Sound on" : "Play theme"}
    </motion.button>
  );
}
