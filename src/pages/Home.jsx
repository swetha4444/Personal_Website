import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { FaGithub, FaLinkedin, FaGraduationCap, FaArrowRight, FaEnvelope } from "react-icons/fa";
import { profile, skills, stats, experience, projects } from "../data/content";
import { Reveal, SpotCard, Magnetic, Tilt, stagger, item } from "../components/motion";
import HeroScene from "../components/HeroScene";
import NameTitle from "../components/NameTitle";
import CharacterCard from "../components/CharacterCard";
import AlphabetWall from "../components/AlphabetWall";
import LightWall from "../components/LightWall";
import ContactForm from "../components/ContactForm";
import TimelineVine from "../components/TimelineVine";
import UpsideDownRift from "../components/UpsideDownRift";

const ease = [0.22, 1, 0.36, 1];

function RotatingRole() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative block h-[1.5em] overflow-hidden leading-[1.5]">
      <AnimatePresence initial={false}>
        <motion.span
          key={i}
          className="absolute left-0 right-0 top-0 whitespace-nowrap" style={{ color: "var(--a2)", textShadow: "0 0 28px rgba(255, 154, 61,0.45)" }}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          {profile.roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 120]);
  const opacity = useTransform(scrollY, [0, 450], [1, 0]);
  return (
    <section className="relative min-h-screen flex items-center justify-center px-5 sm:px-8 pt-28">
      <HeroScene />
      <motion.div style={{ y, opacity }} className="relative z-10 max-w-7xl w-full flex flex-col-reverse md:flex-row items-center gap-6 md:gap-8">
        <div id="hero-monster" className="hidden lg:block shrink-0 w-48 xl:w-64 h-[min(520px,70vh)]" aria-hidden="true" />
        <div className="flex-1 text-center md:text-left">
          <AlphabetWall text="Chapter One: The Arrival" size="clamp(0.95rem, 1.9vw, 1.25rem)" className="mb-6" />
          <h1 className="sr-only">{profile.name}</h1>
          <NameTitle className="w-full max-w-[560px] mx-auto md:mx-0" />
          <motion.p className="text-3xl sm:text-4xl mt-5" style={{ fontFamily: "var(--mono)", letterSpacing: ".06em" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }}>
            <RotatingRole />
          </motion.p>
          <motion.p className="muted text-lg mt-5 max-w-xl mx-auto md:mx-0" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8, ease }}>
            {profile.tagline}
          </motion.p>
          <motion.div className="flex flex-wrap gap-3 mt-8 justify-center md:justify-start" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.8, ease }}>
            <Magnetic><button className="btn btn-intro" onClick={() => window.dispatchEvent(new CustomEvent("guide:intro"))}><span className="intro-dot" aria-hidden="true" /> Introduce Swetha <span className="intro-tag">2 min · voice</span></button></Magnetic>
            <Magnetic><Link to="/projects" className="btn btn-primary">View my work <FaArrowRight size={12} /></Link></Magnetic>
            <Magnetic><a href="#home-contact" className="btn" onClick={(e) => { e.preventDefault(); const el = document.getElementById("home-contact"); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => { const f = el.querySelector("input, textarea"); if (f) f.focus({ preventScroll: true }); }, 700); } }}><FaEnvelope size={13} /> Get in touch</a></Magnetic>
          </motion.div>
          <motion.div className="flex gap-5 mt-8 text-xl muted justify-center md:justify-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
            <a className="hover:text-white transition-colors" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
            <a className="hover:text-white transition-colors" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
            <a className="hover:text-white transition-colors" href={profile.scholar} target="_blank" rel="noreferrer" aria-label="Google Scholar"><FaGraduationCap /></a>
          </motion.div>
        </div>

        <motion.div
          id="hero-photo"
          className="relative shrink-0"
          initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.4, duration: 1, ease }}
        >
          <Tilt max={10} className="relative w-52 sm:w-60 lg:w-52 xl:w-64">
            <motion.div className="absolute -inset-4 rounded-[2rem]" style={{ background: "var(--grad)", filter: "blur(30px)", opacity: 0.4 }} animate={{ rotate: [0, 6, 0, -6, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} />
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
              <CharacterCard photo={profile.photo} alt={profile.name} name={profile.name} />
            </motion.div>
          </Tilt>
        </motion.div>
      </motion.div>
    </section>
  );
}

function SectionHead({ eyebrow, title, to }) {
  return (
    <Reveal className="flex items-end justify-between mb-10 gap-4">
      <div>
        <AlphabetWall text={eyebrow} className="mb-4" />
        <h2 className="text-3xl sm:text-5xl">{title}</h2>
      </div>
      {to && <div className="hidden sm:block shrink-0"><Link to={to} className="btn">See all <FaArrowRight size={11} /></Link></div>}
    </Reveal>
  );
}

function Stats() {
  return (
    <motion.section className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
      {stats.map((s) => (
        <motion.div key={s.label} variants={item} className="glass p-6 text-center">
          <div className="text-5xl neon" style={{ fontFamily: "var(--mono)" }}>{s.value}</div>
          <div className="muted text-sm mt-2">{s.label}</div>
        </motion.div>
      ))}
    </motion.section>
  );
}

function SkillsMarquee() {
  const all = Object.values(skills).flat();
  const row = (
    <div className="marquee-track" aria-hidden>
      {all.map((s) => <span key={s} className="chip" style={{ padding: "8px 18px", fontSize: 14 }}>{s}</span>)}
    </div>
  );
  return (
    <Reveal className="py-24">
      <div className="marquee">{row}{row}</div>
    </Reveal>
  );
}

function About() {
  return (
    <section id="home-about" className="max-w-6xl mx-auto px-5 sm:px-8 pb-28">
      <div>
        <SectionHead eyebrow="Chapter Two · About" title="Where AI meets engineering" to="/about" />
        <div className="grid md:grid-cols-5 gap-6">
          <Reveal className="md:col-span-3 glass p-8"><p className="text-lg leading-relaxed" style={{ color: "#d6d9e6" }}>{profile.about}</p></Reveal>
          <Reveal delay={0.1} className="md:col-span-2 glass p-8">
            <h3 className="font-semibold mb-4">Toolbox</h3>
            <div className="flex flex-wrap gap-2">
              {["Python", "LangGraph", "PyTorch", "FastAPI", "AWS", "Terraform", "React", "Java"].map((s) => <span key={s} className="chip">{s}</span>)}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="home-experience" className="max-w-4xl mx-auto px-5 sm:px-8 pb-28">
      <SectionHead eyebrow="Chapter Three · Experience" title="Where I've worked" to="/work" />
      <div className="relative pl-8">
        <TimelineVine />
        {experience.slice(0, 4).map((e, i) => (
          <Reveal key={e.id} delay={i * 0.05} className="relative mb-6">
            <span className="spore" style={{ left: -32, top: 22 }} aria-hidden="true" />
            <SpotCard className="p-6 dossier" tilt={2}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="dossier-title">{e.company}</h3>
                <span className="dossier-date">[{e.period}]</span>
              </div>
              <p className="dossier-role">ROLE: {e.role}</p>
            </SpotCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Featured() {
  return (
    <section id="home-projects" className="max-w-6xl mx-auto px-5 sm:px-8 pb-28">
      <SectionHead eyebrow="Chapter Four · Files" title="Selected work" to="/projects" />
      <div className="grid md:grid-cols-2 gap-6">
        {projects.slice(0, 4).map((p, i) => (
          <Reveal key={p.title} delay={(i % 2) * 0.1}>
            <SpotCard className="p-7 h-full flex flex-col">
              <h3 className="text-xl font-semibold">{p.title}</h3>
              <p className="muted mt-3 flex-1">{p.description}</p>
              <div className="flex flex-wrap gap-2 mt-5">{p.tags.slice(0, 4).map((t) => <span key={t} className="chip">{t}</span>)}</div>
            </SpotCard>
          </Reveal>
        ))}
      </div>
      <div className="mt-8 text-center sm:hidden"><Link to="/projects" className="btn">See all projects</Link></div>
    </section>
  );
}

function Contact() {
  return (
    <section id="home-contact" className="relative z-10 -mt-40 max-w-6xl mx-auto px-5 sm:px-8 pb-24 grid md:grid-cols-[1fr_minmax(260px,420px)] gap-6 md:gap-10 items-end">
      <Reveal className="glass p-6 sm:p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 50% 0%, var(--a1), transparent 60%)" }} />
        <div className="relative">
          <AlphabetWall text="Final Chapter" className="mb-3" />
          <h2 className="text-2xl sm:text-4xl">Let's open a gate together</h2>
          <p className="muted mt-2 max-w-md mx-auto text-sm sm:text-base">Open to roles, research collaborations and interesting problems.</p>
          <div className="mt-4"><ContactForm /></div>
          <p className="muted mt-3 text-sm" style={{ fontFamily: "var(--mono)", fontSize: 15, letterSpacing: ".04em" }}>
            <a href={`mailto:${profile.email}`} className="hover:text-white transition-colors">{profile.email}</a>
            <span className="mx-2" style={{ color: "var(--a1)" }}>·</span>
            <a href={`mailto:${profile.emailPersonal}`} className="hover:text-white transition-colors">{profile.emailPersonal}</a>
          </p>
        </div>
      </Reveal>
      {/* spot where the 3D Castle Byers model stands (rendered by DemogorgonLayer when public/models/castle_byers.glb exists) */}
      <div id="castle-spot" className="hidden md:block h-[min(400px,52vh)]" aria-hidden="true" />
    </section>
  );
}

export default function Home() {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.5 }}>
      <Hero />
      <Stats />
      <SkillsMarquee />
      <About />
      <Experience />
      <Featured />
      <UpsideDownRift />
      <Contact />
      <LightWall />
    </motion.main>
  );
}
