import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaBars, FaTimes, FaFileDownload } from "react-icons/fa";
import { profile } from "../data/content";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/work", label: "Work" },
  { to: "/projects", label: "Projects" },
  { to: "/research", label: "Research" },
  { to: "/blog", label: "Blog" },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  return (
    <motion.header
      className="fixed top-4 inset-x-0 z-50 flex justify-center px-4"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav className="glass w-full max-w-3xl flex items-center justify-between px-3 py-2" style={{ borderRadius: 999 }}>
        <Link to="/" className="px-3 font-bold text-lg gradient-text" style={{ fontFamily: "Space Grotesk" }}>
          swetha.
        </Link>

        <ul className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className="relative block px-4 py-2 text-sm font-medium">
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full"
                        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid var(--border)" }}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative" style={{ color: isActive ? "var(--text)" : "var(--muted)" }}>{l.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <a href={profile.resume} target="_blank" rel="noreferrer" className="hidden md:inline-flex btn btn-primary" style={{ padding: "8px 18px" }}>
          <FaFileDownload size={12} /> Resume
        </a>
        <button className="md:hidden p-3" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="glass md:hidden absolute top-16 inset-x-4 p-3 flex flex-col"
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            style={{ background: "rgba(12,12,22,0.95)" }}
          >
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)} className="px-4 py-3 rounded-xl text-sm font-medium" style={({ isActive }) => ({ color: isActive ? "var(--text)" : "var(--muted)", background: isActive ? "rgba(255,255,255,0.08)" : "transparent" })}>
                {l.label}
              </NavLink>
            ))}
            <a href={profile.resume} target="_blank" rel="noreferrer" className="btn btn-primary justify-center mt-2">Resume</a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
