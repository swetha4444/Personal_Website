import React, { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { profile } from "../data/content";

// Sends the visitor's message to Swetha's inbox through the Cloudflare Worker (the email key lives there, not here).
const PROXY = process.env.REACT_APP_CHAT_PROXY_URL;

export default function ContactForm() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending"); setErr("");
    try {
      if (!PROXY) throw new Error("not configured");
      const r = await fetch(`${PROXY.replace(/\/$/, "")}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, subject, message, website: trap }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "failed");
      setState("sent"); setEmail(""); setSubject(""); setMessage("");
    } catch (ex) {
      setErr(ex.message && ex.message !== "failed" && ex.message !== "not configured" && ex.message !== "Failed to fetch" ? ex.message : "Couldn't send it just now.");
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="cf-done" role="status">
        <div className="file-code" style={{ marginBottom: ".4rem" }}>Message received</div>
        <p>Thank you! Your message went through the gate. Swetha will reply to you soon.</p>
        <button className="btn mt-4" type="button" onClick={() => setState("idle")}>Send another</button>
      </div>
    );
  }

  return (
    <form className="cf" onSubmit={submit}>
      <label className="cf-label" htmlFor="cf-email">Your email</label>
      <input id="cf-email" className="lw-input cf-input" type="email" required maxLength={200} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <label className="cf-label" htmlFor="cf-sub">Subject</label>
      <input id="cf-sub" className="lw-input cf-input" type="text" required maxLength={120} placeholder="What's this about?" value={subject} onChange={(e) => setSubject(e.target.value)} />
      <label className="cf-label" htmlFor="cf-msg">Message</label>
      <textarea id="cf-msg" className="lw-input cf-input cf-area" required minLength={3} maxLength={3000} rows={3} placeholder="Say hello, share an opportunity, or ask anything…" value={message} onChange={(e) => setMessage(e.target.value)} />
      {/* hidden trap field: people never see it, bots fill it in */}
      <input className="cf-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
      <button className="btn btn-primary cf-send" type="submit" disabled={state === "sending"}><FaPaperPlane size={13} /> {state === "sending" ? "Sending…" : "Send message"}</button>
      {state === "error" && (
        <p className="cf-err" role="alert">{err} You can also email me directly at <a href={`mailto:${profile.emailPersonal}`}>{profile.emailPersonal}</a>.</p>
      )}
    </form>
  );
}
