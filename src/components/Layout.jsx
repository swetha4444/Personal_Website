import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FaGithub, FaLinkedin, FaGraduationCap } from "react-icons/fa";
import Aurora from "./Aurora";
import Navbar from "./SiteNav";
import Vines from "./Vines";
import DemogorgonLayer from "./DemogorgonLayer";
import MusicToggle from "./MusicToggle";
import VoiceGuide from "./VoiceGuide";
import UpsideDown from "./UpsideDown";
import EasterEggs from "./EasterEggs";
import { profile } from "../data/content";

export default function Layout({ children }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <div className="relative min-h-screen">
      <Aurora />
      <motion.div className="progress-bar" style={{ scaleX }} />
      <Vines />
      <DemogorgonLayer />
      <Navbar />
      <MusicToggle />
      <VoiceGuide />
      <UpsideDown />
      <EasterEggs />
      {children}
      <footer className="max-w-6xl mx-auto px-5 sm:px-8 pb-28 sm:pb-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 muted text-sm" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="text-center sm:text-left">
          <div onClick={() => { window.__eggTaps = (window.__eggTaps || 0) + 1; if (window.__eggTaps >= 5) { window.__eggTaps = 0; window.dispatchEvent(new CustomEvent("egg", { detail: "run" })); } }}>© {new Date().getFullYear()} {profile.name}</div>
          <div className="mt-1 text-xs" style={{ opacity: 0.75 }}>
            Some doors open with the right words. A fan tribute to Stranger Things (Netflix). Credits: 3D models by STVFX and their original artists · D8 cursor by Sharky Overlord · title lettering inspired by rob2.
          </div>
        </div>
        <div className="flex gap-5 text-lg">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
          <a href={profile.scholar} target="_blank" rel="noreferrer" aria-label="Google Scholar"><FaGraduationCap /></a>
        </div>
      </footer>
    </div>
  );
}
