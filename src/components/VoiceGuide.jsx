import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaMicrophone, FaStop, FaPlay, FaPause, FaForward, FaBackward, FaTimes, FaPaperPlane } from "react-icons/fa";
import { TOUR } from "../voice/script";
import { toSpeech, splitSentences, pickVoice } from "../voice/speech";
import { parseCommand } from "../voice/commands";
import { askPortfolio } from "../chatbot/ask";

// Swetha's voice guide: speaks a short tour, answers spoken or typed questions, and scrolls / opens things on the
// page while it explains. Voice output and input use the browser's own speech services (no API key needed).
const SEEN_KEY = "voice-guide-seen";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export default function VoiceGuide() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [invite, setInvite] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | speaking | listening | thinking | paused
  const [caption, setCaption] = useState("");
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");

  const token = useRef(0);          // bumped to cancel whatever is being said
  const tourIdx = useRef(0);
  const tourOn = useRef(false);
  const pathRef = useRef(pathname);
  const voice = useRef(null);
  const rec = useRef(null);
  const history = useRef([]);
  const lastSaid = useRef("");
  useEffect(() => { pathRef.current = pathname; }, [pathname]);

  // voices load asynchronously in most browsers
  useEffect(() => {
    if (!canSpeak) return undefined;
    const load = () => { voice.current = pickVoice(window.speechSynthesis.getVoices()); };
    load();
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", load);
  }, []);

  // arrival invite (browsers only allow speech after a click, so we ask first)
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(SEEN_KEY) === "1"; } catch (e) { /* storage unavailable */ }
    if (seen) return undefined;
    const t = setTimeout(() => setInvite(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const markSeen = () => { try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) { /* storage unavailable */ } };

  const stopSpeech = useCallback(() => {
    token.current += 1;
    if (canSpeak) window.speechSynthesis.cancel();
  }, []);

  // say a text sentence by sentence; resolves true when finished, false if it was cancelled
  const speak = useCallback((text, my) => new Promise((resolve) => {
    const parts = splitSentences(toSpeech(text));
    let i = 0;
    const next = () => {
      if (my !== token.current) return resolve(false);
      if (i >= parts.length) return resolve(true);
      const sentence = parts[i++];
      setCaption(sentence); setStatus("speaking");
      if (!canSpeak) { setTimeout(next, Math.min(6000, sentence.length * 55)); return; }
      const u = new SpeechSynthesisUtterance(sentence);
      if (voice.current) { u.voice = voice.current; u.lang = voice.current.lang; }
      u.rate = 1; u.pitch = 1.02;
      let done = false;
      const go = () => { if (!done) { done = true; clearTimeout(guard); next(); } };
      // some browsers never fire onend; don't hang the tour
      const guard = setTimeout(() => { window.speechSynthesis.cancel(); go(); }, sentence.length * 90 + 4000);
      u.onend = go;
      u.onerror = () => { if (!done) { done = true; clearTimeout(guard); resolve(my === token.current ? true : false); } };
      window.speechSynthesis.speak(u);
    };
    next();
  }), []);

  const scrollToId = useCallback(async (id) => {
    // all papers live in one book: ask it to open at the right paper
    const pub = /^pub-(\d+)$/.exec(id);
    if (pub) {
      for (let k = 0; k < 40 && !document.getElementById("pub-book"); k++) await sleep(100);
      window.dispatchEvent(new CustomEvent("guide:openPaper", { detail: { index: Number(pub[1]) } }));
      id = "pub-book";
    }
    for (let k = 0; k < 40; k++) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("guide-highlight");
        setTimeout(() => el.classList.remove("guide-highlight"), 4500);
        return;
      }
      await sleep(100);
    }
  }, []);

  const goTo = useCallback(async (nav, my) => {
    if (!nav) return;
    if (nav.closeProject) window.dispatchEvent(new CustomEvent("guide:closeProject"));
    if (nav.route && nav.route !== pathRef.current) { navigate(nav.route); await sleep(1000); }
    else if (nav.route && !nav.anchor && !nav.project) window.scrollTo({ top: 0, behavior: "smooth" });
    if (my !== token.current) return;
    if (nav.project) {
      // wait until the Projects page has actually mounted, then open the project (and nudge once more in case it was slow)
      for (let k = 0; k < 50 && !document.querySelector(".board"); k++) await sleep(100);
      window.dispatchEvent(new CustomEvent("guide:openProject", { detail: { title: nav.project } }));
      await sleep(500);
      if (!document.querySelector(".max-w-3xl.overflow-y-auto")) window.dispatchEvent(new CustomEvent("guide:openProject", { detail: { title: nav.project } }));
      await sleep(300);
      return;
    }
    if (nav.anchor) await scrollToId(nav.anchor);
  }, [navigate, scrollToId]);

  const runTour = useCallback(async (from = 0) => {
    stopSpeech();
    const my = token.current;
    tourOn.current = true; setOpen(true); setInvite(false); markSeen(); setHeard("");
    for (let i = from; i < TOUR.length; i++) {
      tourIdx.current = i;
      await goTo(TOUR[i].go, my);
      if (my !== token.current) return;
      lastSaid.current = TOUR[i].say;
      if (!(await speak(TOUR[i].say, my))) return;
      await sleep(450);
    }
    tourOn.current = false; setStatus("idle"); setCaption("That's the tour! Ask me anything, or press the microphone.");
  }, [goTo, speak, stopSpeech]);

  const ask = useCallback(async (text) => {
    stopSpeech(); tourOn.current = false;
    const my = token.current;
    setStatus("thinking"); setCaption("Thinking…");
    const a = await askPortfolio(text, history.current);
    if (my !== token.current) return;
    history.current = [...history.current, { role: "user", content: text }, { role: "assistant", content: a.text }].slice(-8);
    // keep spoken answers short; the full text is in the chat
    let say = a.text;
    if (say.length > 650) say = (say.slice(0, 650).match(/^[\s\S]*[.!?]/) || [say.slice(0, 650)])[0];
    lastSaid.current = say;
    await goTo(a.nav, my);
    if (my !== token.current) return;
    await speak(say, my);
    if (my === token.current) setStatus("idle");
  }, [goTo, speak, stopSpeech]);

  const handle = useCallback(async (text) => {
    const cmd = parseCommand(text);
    setHeard(text);
    switch (cmd.type) {
      case "stop": stopSpeech(); tourOn.current = false; setStatus("idle"); setCaption("Okay, I'll stop."); break;
      case "pause": stopSpeech(); setStatus("paused"); setCaption("Paused. Say resume to continue."); break;
      case "resume": runTour(tourIdx.current); break;
      case "next": runTour(Math.min(tourIdx.current + 1, TOUR.length - 1)); break;
      case "prev": runTour(Math.max(tourIdx.current - 1, 0)); break;
      case "tour": runTour(0); break;
      case "repeat": { stopSpeech(); const my = token.current; if (lastSaid.current) { await speak(lastSaid.current, my); if (my === token.current) setStatus("idle"); } break; }
      case "scroll": window.scrollBy({ top: cmd.dir * window.innerHeight * 0.8, behavior: "smooth" }); break;
      case "go": { stopSpeech(); tourOn.current = false; const my = token.current; await goTo({ route: cmd.route, anchor: cmd.anchor }, my); await speak(`Here is ${cmd.label}.`, my); if (my === token.current) setStatus("idle"); break; }
      case "question": ask(cmd.text); break;
      default: break;
    }
  }, [ask, goTo, runTour, speak, stopSpeech]);

  // microphone (the browser's speech recognition)
  const listen = () => {
    if (!SR) return;
    if (status === "listening") { try { rec.current && rec.current.stop(); } catch (e) { /* not started */ } return; }
    stopSpeech();
    const r = new SR();
    r.lang = "en-US"; r.interimResults = true; r.maxAlternatives = 1;
    let finalText = "";
    r.onstart = () => { setStatus("listening"); setCaption("Listening…"); setHeard(""); };
    r.onresult = (e) => { let t = ""; for (const res of e.results) { t += res[0].transcript; if (res.isFinal) finalText = t; } setHeard(t); };
    r.onerror = (e) => { setStatus("idle"); setCaption(e.error === "not-allowed" ? "The microphone is blocked. Allow it in your browser, or type your question below." : "I didn't catch that. Try again, or type below."); };
    r.onend = () => { if (finalText) handle(finalText); else setStatus((s) => (s === "listening" ? "idle" : s)); };
    rec.current = r;
    try { r.start(); } catch (e) { /* already running */ }
  };

  // other parts of the page can start the tour (e.g. the home page "Voice tour" button)
  useEffect(() => {
    const start = () => runTour(0);
    window.addEventListener("guide:start", start);
    return () => window.removeEventListener("guide:start", start);
  }, [runTour]);
  useEffect(() => () => { stopSpeech(); }, [stopSpeech]);

  const submitTyped = (e) => { e.preventDefault(); if (!typed.trim()) return; const t = typed.trim(); setTyped(""); handle(t); };
  const speaking = status === "speaking";

  return (
    <>
      {/* launcher */}
      <motion.button
        onClick={() => { setOpen((o) => !o); setInvite(false); markSeen(); }}
        aria-label="Voice guide"
        aria-expanded={open}
        className="fixed bottom-16 left-4 sm:bottom-20 sm:left-6 z-50 btn"
        style={{ padding: "6px 12px" }}
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }} whileTap={{ scale: 0.94 }}
      >
        <FaMicrophone size={13} /> <span className="hidden sm:inline">Voice guide</span>
      </motion.button>

      {/* arrival invite */}
      <AnimatePresence>
        {invite && !open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
            className="fixed left-4 sm:left-6 bottom-32 sm:bottom-36 z-[55] glass p-4"
            style={{ width: "min(320px, calc(100vw - 2rem))", background: "rgba(14,4,6,.94)" }}
            role="dialog" aria-label="Voice tour invitation"
          >
            <div className="flex gap-3 items-start">
              <div className="guide-orb speaking" />
              <div>
                <div style={{ fontFamily: "'Special Elite', monospace", fontSize: 17, color: "#f3e6cb" }}>Hi, I'm Swetha's voice guide.</div>
                <p className="muted text-sm mt-1">Want a quick spoken tour of her projects, research and background?</p>
                <div className="flex gap-2 mt-3">
                  <button className="btn btn-primary" style={{ padding: "4px 14px", fontSize: 18 }} onClick={() => runTour(0)}><FaPlay size={10} /> Start tour</button>
                  <button className="btn" style={{ padding: "4px 14px", fontSize: 18 }} onClick={() => { setInvite(false); markSeen(); }}>Maybe later</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14 }}
            className="fixed left-4 sm:left-6 bottom-32 sm:bottom-36 z-[60] glass overflow-hidden"
            style={{ width: "min(350px, calc(100vw - 2rem))", background: "rgba(14,4,6,.95)" }}
            role="region" aria-label="Voice guide"
          >
            <div className="flex items-center gap-3 p-3" style={{ borderBottom: "1px solid var(--border)" }}>
              <div className={`guide-orb ${status === "speaking" ? "speaking" : status === "listening" ? "listening" : status === "thinking" ? "thinking" : ""}`} />
              <div className="flex-1">
                <div style={{ fontFamily: "'Special Elite', monospace", fontSize: 17, color: "#f3e6cb" }}>Voice guide</div>
                <div className="muted" style={{ fontFamily: "var(--mono)", fontSize: 16, letterSpacing: ".08em" }}>{status === "idle" ? "READY" : status.toUpperCase()}</div>
              </div>
              <button aria-label="Close voice guide" onClick={() => { setOpen(false); }} className="p-2 muted hover:text-white"><FaTimes /></button>
            </div>

            <div className="p-3" aria-live="polite">
              <div className="text-sm leading-relaxed" style={{ color: "#e6d9c2", minHeight: 64 }}>
                {caption || "Press Start tour, hold a conversation with the mic, or type a question below."}
              </div>
              {heard && <div className="mt-2 text-xs muted" style={{ fontFamily: "var(--mono)", fontSize: 16 }}>You: “{heard}”</div>}
            </div>

            <div className="flex items-center gap-2 px-3 pb-2">
              <button className="btn btn-primary" style={{ padding: "5px 12px", fontSize: 18 }} onClick={() => runTour(0)}><FaPlay size={10} /> Tour</button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label="Previous" onClick={() => runTour(Math.max(tourIdx.current - 1, 0))}><FaBackward size={11} /></button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label={status === "paused" ? "Resume" : "Pause"} onClick={() => (status === "paused" ? runTour(tourIdx.current) : handle("pause"))}>{status === "paused" ? <FaPlay size={11} /> : <FaPause size={11} />}</button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label="Next" onClick={() => runTour(Math.min(tourIdx.current + 1, TOUR.length - 1))}><FaForward size={11} /></button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label="Stop" onClick={() => handle("stop")}><FaStop size={11} /></button>
              {SR && (
                <button className={`btn ${status === "listening" ? "btn-primary" : ""}`} style={{ padding: "5px 12px", marginLeft: "auto" }} aria-label={status === "listening" ? "Stop listening" : "Ask with your voice"} onClick={listen}><FaMicrophone size={12} /></button>
              )}
            </div>

            <form onSubmit={submitTyped} className="flex gap-2 p-3" style={{ borderTop: "1px solid var(--border)" }}>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={SR ? "Or type a question…" : "Type a question…"} aria-label="Type a question for the guide"
                className="flex-1 rounded px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none" style={{ background: "rgba(255,255,255,.07)", border: "1px solid var(--border)" }} />
              <button type="submit" className="btn" style={{ padding: "5px 10px" }} aria-label="Ask"><FaPaperPlane size={12} /></button>
            </form>
            <div className="px-3 pb-3 muted" style={{ fontSize: 11, lineHeight: 1.4 }}>
              {SR ? "Voice input uses your browser's speech service. " : "Voice input isn't supported in this browser, but typing works. "}
              {!canSpeak && "Spoken answers aren't supported here, so you'll see captions instead."}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">{speaking ? caption : ""}</span>
    </>
  );
}
