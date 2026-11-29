import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FaGithub, FaLinkedin, FaGraduationCap } from "react-icons/fa";
import Aurora from "./Aurora";
import Navbar from "./SiteNav";
import Lights from "./Lights";
import Vines from "./Vines";
import DemogorgonLayer from "./DemogorgonLayer";
import MusicToggle from "./MusicToggle";
import { profile } from "../data/content";

export default function Layout({ children }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <div className="relative min-h-screen">
      <Aurora />
      <motion.div className="progress-bar" style={{ scaleX }} />
      <Lights />
      <Vines />
      <DemogorgonLayer />
      <Navbar />
      <MusicToggle />
      {children}
      <footer className="max-w-6xl mx-auto px-5 sm:px-8 pb-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 muted text-sm" style={{ borderTop: "1px solid var(--border)" }}>
        <span>© {new Date().getFullYear()} {profile.name} · Demogorgon 3D model by <a href="https://sketchfab.com/gio.arindauli3" target="_blank" rel="noreferrer" style={{ color: "var(--a2)" }}>STVFX</a> on Sketchfab</span>
        <div className="flex gap-5 text-lg">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
          <a href={profile.scholar} target="_blank" rel="noreferrer" aria-label="Google Scholar"><FaGraduationCap /></a>
        </div>
      </footer>
    </div>
  );
}
