import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaGraduationCap, FaFileDownload, FaEnvelope } from "react-icons/fa";
import { profile, skills, education, awards } from "../data/content";
import { Page, Reveal, stagger, item } from "../components/motion";

const photos = ["me2.jpg", "me3.jpg"].map((f) => process.env.PUBLIC_URL + "/images/" + f);
const caps = ["Last seen: the library", "Always with a laptop"];
const tilts = [-4, 3.5];

function Snap({ src, caption, tilt, big = false }) {
  return (
    <motion.div className={`snap ${big ? "snap-big" : ""}`} style={{ rotate: tilt }} whileHover={{ rotate: 0, y: -6, scale: 1.03 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
      <span className="tape" aria-hidden="true" />
      <div className="snap-photo"><img src={src} alt="" loading="lazy" /></div>
      <div className="snap-cap">{caption}</div>
    </motion.div>
  );
}

const Section = ({ code, title }) => (
  <Reveal className="mt-20 mb-8">
    <div className="file-code">{code}</div>
    <h2 className="text-3xl sm:text-4xl">{title}</h2>
  </Reveal>
);

export default function About() {
  return (
    <Page eyebrow="Chapter Two · About" title="Hi, I'm Swetha" subtitle="Software developer and AI enthusiast, currently at UMass Amherst.">
      <div className="grid md:grid-cols-5 gap-10 items-start">
        {/* the photos, taped to the wall */}
        <Reveal className="md:col-span-2">
          <div className="relative pt-4 pb-2">
            <Snap src={profile.photo} caption="Subject 001: Swetha S." tilt={-2} big />
            <div className="grid grid-cols-2 gap-4 mt-7">
              {photos.map((src, i) => <Snap key={src} src={src} caption={caps[i]} tilt={tilts[i]} />)}
            </div>
          </div>
        </Reveal>

        {/* the classified file */}
        <div className="md:col-span-3 space-y-6">
          <Reveal delay={0.1}>
            <div className="dossier file p-6 sm:p-8 relative">
              <div className="stamp" aria-hidden="true">Classified</div>
              <div className="file-code">Hawkins National Laboratory · Personnel File</div>
              <dl className="file-grid">
                <dt>Name</dt><dd>{profile.name}</dd>
                <dt>Aliases</dt><dd>{profile.roles.join(" · ")}</dd>
                <dt>Base</dt><dd>Amherst, MA (UMass Amherst, MS CS)</dd>
                <dt>Ability</dt><dd>Builds LLM agents and the platforms under them</dd>              </dl>
              <p className="dossier-body mt-5" style={{ fontSize: 16.5, color: "#d8c8a8" }}>{profile.about}</p>
            </div>
          </Reveal>
          <Reveal delay={0.15} className="flex flex-wrap gap-3">
            <a className="btn btn-primary" href={profile.resume} target="_blank" rel="noreferrer"><FaFileDownload size={13} /> Resume</a>
            <a className="btn" href={`mailto:${profile.email}`}><FaEnvelope size={13} /> Email</a>
            <a className="btn" href={`mailto:${profile.emailPersonal}`}><FaEnvelope size={13} /> Personal email</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer"><FaGithub /> GitHub</a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer"><FaLinkedin /> LinkedIn</a>
            <a className="btn" href={profile.scholar} target="_blank" rel="noreferrer"><FaGraduationCap /> Scholar</a>
          </Reveal>
        </div>
      </div>

      <Section code="Exhibit B" title="Lab records & commendations" />
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          {education.map((e, i) => (
            <Reveal key={e.school} delay={i * 0.08}>
              <div className="dossier file p-6">
                <div className="flex justify-between gap-3 flex-wrap"><h3 className="dossier-title">{e.school}</h3><span className="dossier-date">{e.when}</span></div>
                <p className="dossier-role">{e.degree}</p>
                <p className="mt-3" style={{ fontFamily: "var(--mono)", fontSize: 22, color: "#ffb347" }}>GPA {e.gpa}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}>
          <div className="dossier file p-6 h-full">
            <h3 className="dossier-title mb-4">Commendations</h3>
            <ul className="space-y-3 dossier-body">
              {awards.map((a) => <li key={a} className="flex gap-3"><span style={{ color: "var(--a1)" }}>★</span>{a}</li>)}
            </ul>
          </div>
        </Reveal>
      </div>

      <Section code="Exhibit C" title="Abilities" />
      <p className="dossier-body mb-6" style={{ maxWidth: 560 }}>Character sheet, as recorded by the party. Rolled with advantage.</p>
      <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" variants={stagger(0.07)} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
        {Object.entries(skills).map(([group, list], gi) => (
          <motion.div key={group} variants={item}>
            <div className="dossier file p-6 h-full relative">
              <span className="rune" aria-hidden="true">{["⚔", "✦", "☄", "⚗", "♜", "☾"][gi % 6]}</span>
              <h3 className="dossier-title mb-1">{group}</h3>
              <div className="skill-bar" aria-hidden="true"><i style={{ width: `${72 + ((gi * 7) % 24)}%` }} /></div>
              <div className="flex flex-wrap gap-2 mt-4">{list.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </Page>
  );
}
