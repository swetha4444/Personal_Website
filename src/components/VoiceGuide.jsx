import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaMicrophone, FaStop, FaPlay, FaPause, FaForward, FaBackward, FaTimes, FaPaperPlane } from "react-icons/fa";
import { TOUR, INTRO, storyFor } from "../voice/script";
import { chunkSpeech, pickVoice, fetchAudio, ttsAvailable } from "../voice/speech";
import { parseCommand } from "../voice/commands";
import { askPortfolio } from "../chatbot/ask";

const AssistantBot = lazy(() => import("./AssistantBot"));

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
  const audioEl = useRef(null);     // the natural-voice clip that is playing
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
    if (audioEl.current) { audioEl.current.pause(); audioEl.current.onended = null; audioEl.current.onerror = null; audioEl.current = null; }
    if (canSpeak) window.speechSynthesis.cancel();
  }, []);

  // say a text sentence by sentence; resolves true when finished, false if it was cancelled
  const speak = useCallback((text, my, shortFirst = false) => new Promise((resolve) => {
    const parts = chunkSpeech(text, shortFirst);
    // request the first lines right away so the next one is ready before the current one ends
    if (ttsAvailable()) parts.slice(0, 3).forEach((c) => fetchAudio(c.s));
    let i = 0;
    const next = () => {
      if (my !== token.current) return resolve(false);
      if (i >= parts.length) return resolve(true);
      const { s: sentence, gap } = parts[i++];
      // start fetching the next sentence's audio now so there is no gap between sentences
      if (ttsAvailable()) { for (let k = 0; k < 3; k++) if (parts[i + k]) fetchAudio(parts[i + k].s); }
      if (i > 1 && gap) { setTimeout(() => say(sentence), gap); return; }
      say(sentence);
    };
    const browserVoice = (sentence) => {
      if (!canSpeak) { setTimeout(next, Math.min(6000, sentence.length * 55)); return; }
      speakWithBrowser(sentence);
    };
    const say = (sentence) => {
      if (my !== token.current) return resolve(false);
      setCaption(sentence.replace(/Ay Pee Eyes/g, "APIs").replace(/Ay Pee Eye/g, "API").replace(/Ay Eyes/g, "AIs").replace(/Ay Eye/g, "AI")); setStatus("speaking");
      if (ttsAvailable()) {
        fetchAudio(sentence).then((url) => {
          if (my !== token.current) return resolve(false);
          if (!url) return browserVoice(sentence); // relay can't make audio: use the browser voice
          const a = new Audio(url);
          audioEl.current = a;
          let ended = false;
          const fin = () => { if (!ended) { ended = true; if (audioEl.current === a) audioEl.current = null; next(); } };
          a.onended = fin;
          a.onerror = () => { if (!ended) { ended = true; browserVoice(sentence); } };
          a.play().catch(() => { if (!ended) { ended = true; browserVoice(sentence); } });
        });
        return;
      }
      browserVoice(sentence);
    };
    const speakWithBrowser = (sentence) => {
      const u = new SpeechSynthesisUtterance(sentence);
      if (voice.current) { u.voice = voice.current; u.lang = voice.current.lang; }
      // gentle variety so it doesn't drone: questions lift, exclamations speed up, long sentences slow down a touch
      u.rate = (/!$/.test(sentence) ? 1.04 : sentence.length > 140 ? 0.95 : 0.98);
      u.pitch = /\?$/.test(sentence) ? 1.1 : /!$/.test(sentence) ? 1.06 : 1.0;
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

  const runTour = useCallback(async (from = 0, steps = TOUR) => {
    stopSpeech();
    const my = token.current;
    tourOn.current = true; setOpen(true); setInvite(false); markSeen(); setHeard("");
    if (ttsAvailable()) chunkSpeech(steps[from].say, true).slice(0, 3).forEach((c) => fetchAudio(c.s));
    for (let i = from; i < steps.length; i++) {
      if (steps === TOUR) tourIdx.current = i;
      // talk while the page scrolls or navigates, so the voice starts right away
      const moving = goTo(steps[i].go, my);
      lastSaid.current = steps[i].say;
      // get the next part's opening lines ready while this one plays
      if (ttsAvailable() && steps[i + 1]) chunkSpeech(steps[i + 1].say).slice(0, 2).forEach((c) => fetchAudio(c.s));
      const finished = await speak(steps[i].say, my, i === from);
      await moving;
      if (!finished) return;
      await sleep(steps === TOUR ? 450 : 100);
    }
    tourOn.current = false; setStatus("idle"); setCaption(steps === TOUR ? "That's the tour! Ask me anything, or press the microphone." : "Want the full walk-through? Press Tour, or ask me anything.");
  }, [goTo, speak, stopSpeech]);
  const runIntro = useCallback(() => runTour(0, INTRO), [runTour]);

  const ask = useCallback(async (text) => {
    stopSpeech(); tourOn.current = false;
    const my = token.current;
    setStatus("thinking"); setCaption("Thinking…");
    const a = await askPortfolio(text, history.current);
    if (my !== token.current) return;
    history.current = [...history.current, { role: "user", content: text }, { role: "assistant", content: a.text }].slice(-8);
    // keep spoken answers short; the full text is in the chat
    const story = a.nav && a.nav.project ? storyFor(a.nav.project) : null;
    let say = story || a.text;
    if (!story && say.length > 650) say = (say.slice(0, 650).match(/^[\s\S]*[.!?]/) || [say.slice(0, 650)])[0];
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
      case "go": { stopSpeech(); tourOn.current = false; const my = token.current; await goTo({ route: cmd.route, anchor: cmd.anchor, project: cmd.project }, my); await speak(`Here is ${cmd.label}.`, my); if (my === token.current) setStatus("idle"); break; }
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
    window.addEventListener("guide:intro", runIntro);
    // the text chatbot asks the guide to take the visitor somewhere
    const go = (e) => { stopSpeech(); goTo(e.detail, token.current); };
    window.addEventListener("guide:go", go);
    return () => { window.removeEventListener("guide:start", start); window.removeEventListener("guide:intro", runIntro); window.removeEventListener("guide:go", go); };
  }, [runTour, runIntro, goTo, stopSpeech]);
  useEffect(() => () => { stopSpeech(); }, [stopSpeech]);
  // fetch the first spoken line of the intro in advance, so pressing the button starts speaking at once
  useEffect(() => {
    if (!ttsAvailable()) return undefined;
    const t = setTimeout(() => chunkSpeech(INTRO[0].say, true).slice(0, 2).forEach((c) => fetchAudio(c.s)), 2500);
    return () => clearTimeout(t);
  }, []);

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
            className="fixed left-4 sm:left-6 bottom-44 sm:bottom-48 z-[55] glass p-4"
            style={{ width: "min(320px, calc(100vw - 2rem))", background: "rgba(14,4,6,.94)" }}
            role="dialog" aria-label="Voice tour invitation"
          >
            <div className="flex gap-3 items-start">
              <Suspense fallback={<div className="guide-orb speaking" />}><AssistantBot status="speaking" size={72} /></Suspense>
              <div>
                <div style={{ fontFamily: "'Special Elite', monospace", fontSize: 17, color: "#f3e6cb" }}>Hi, my name is Dusty!</div>
                <p className="muted text-sm mt-1">Want a two-minute introduction to Swetha, or a tour of the whole site?</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button className="btn btn-intro" style={{ padding: "4px 14px", fontSize: 18 }} onClick={runIntro}><FaPlay size={10} /> Introduce Swetha</button>
                  <button className="btn" style={{ padding: "4px 14px", fontSize: 18 }} onClick={() => runTour(0)}>Tour</button>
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
            className="fixed left-4 sm:left-6 bottom-44 sm:bottom-48 z-[60] glass overflow-hidden"
            style={{ width: "min(350px, calc(100vw - 2rem))", background: "rgba(14,4,6,.95)" }}
            role="region" aria-label="Voice guide"
          >
            <div className="flex items-center gap-3 p-3" style={{ borderBottom: "1px solid var(--border)" }}>
              <Suspense fallback={<div className="guide-orb" />}><AssistantBot status={status} size={84} /></Suspense>
              <div className="flex-1">
                <div style={{ fontFamily: "'Special Elite', monospace", fontSize: 17, color: "#f3e6cb" }}>Dusty</div>
                <div className="muted" style={{ fontFamily: "var(--mono)", fontSize: 16, letterSpacing: ".08em" }}>{status === "idle" ? "READY" : status.toUpperCase()}</div>
              </div>
              <button aria-label="Close voice guide" onClick={() => { setOpen(false); }} className="p-2 muted hover:text-white"><FaTimes /></button>
            </div>

            <div className="p-3" aria-live="polite">
              <div className="text-sm leading-relaxed" style={{ color: "#e6d9c2", minHeight: 64 }}>
                {caption || "Press Intro for a quick pitch, Tour for the whole site, hold a conversation with the mic, or type a question below."}
              </div>
              {heard && <div className="mt-2 text-xs muted" style={{ fontFamily: "var(--mono)", fontSize: 16 }}>You: “{heard}”</div>}
            </div>

            <div className="flex items-center gap-2 px-3 pb-2">
              <button className="btn btn-intro" style={{ padding: "5px 12px", fontSize: 18 }} onClick={runIntro}><FaPlay size={10} /> Intro</button>
              <button className="btn" style={{ padding: "5px 12px", fontSize: 18 }} onClick={() => runTour(0)}>Tour</button>
              {SR && (
                <button className={`btn ${status === "listening" ? "btn-primary" : ""}`} style={{ padding: "5px 12px", marginLeft: "auto" }} aria-label={status === "listening" ? "Stop listening" : "Ask with your voice"} onClick={listen}><FaMicrophone size={12} /> {status === "listening" ? "Listening" : "Ask"}</button>
              )}
            </div>
            <div className="flex items-center gap-2 px-3 pb-3">
              <button className="btn" style={{ padding: "5px 10px" }} aria-label="Previous" onClick={() => runTour(Math.max(tourIdx.current - 1, 0))}><FaBackward size={11} /></button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label={status === "paused" ? "Resume" : "Pause"} onClick={() => (status === "paused" ? runTour(tourIdx.current) : handle("pause"))}>{status === "paused" ? <FaPlay size={11} /> : <FaPause size={11} />}</button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label="Next" onClick={() => runTour(Math.min(tourIdx.current + 1, TOUR.length - 1))}><FaForward size={11} /></button>
              <button className="btn" style={{ padding: "5px 10px" }} aria-label="Stop" onClick={() => handle("stop")}><FaStop size={11} /></button>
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
