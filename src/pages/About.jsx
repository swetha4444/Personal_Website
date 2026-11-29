import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaGraduationCap, FaFileDownload, FaEnvelope } from "react-icons/fa";
import { profile, skills, education, awards } from "../data/content";
import { Page, Reveal, SpotCard, stagger, item } from "../components/motion";

const photos = ["me2.jpg", "me3.jpg", "me4.jpg"].map((f) => process.env.PUBLIC_URL + "/images/" + f);

export default function About() {
  return (
    <Page eyebrow="Chapter Two · About" title="Hi, I'm Swetha" subtitle="Software developer and AI enthusiast, currently at UMass Amherst.">
      <div className="grid md:grid-cols-5 gap-8 items-start">
        <Reveal className="md:col-span-2">
          <div className="grid grid-cols-2 gap-3">
            <img src={profile.photo} alt={profile.name} className="col-span-2 w-full h-72 object-cover rounded-3xl" style={{ border: "1px solid var(--border)" }} />
            {photos.slice(0, 2).map((src, i) => (
              <motion.img key={src} src={src} alt="" className="w-full h-36 object-cover rounded-2xl" style={{ border: "1px solid var(--border)" }} whileHover={{ scale: 1.04, rotate: i ? 1.5 : -1.5 }} transition={{ type: "spring", stiffness: 300 }} />
            ))}
          </div>
        </Reveal>
        <div className="md:col-span-3 space-y-6">
          <Reveal delay={0.1} className="glass p-7"><p className="leading-relaxed text-lg" style={{ color: "#d6d9e6" }}>{profile.about}</p></Reveal>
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

      <Reveal className="mt-20 mb-8"><h2 className="text-3xl sm:text-4xl">Education &amp; Awards</h2></Reveal>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="space-y-5">
          {education.map((e, i) => (
            <Reveal key={e.school} delay={i * 0.08}>
              <SpotCard className="p-6">
                <div className="flex justify-between gap-3 flex-wrap"><h3 className="font-semibold text-lg">{e.school}</h3><span className="chip">{e.when}</span></div>
                <p className="muted mt-2">{e.degree}</p>
                <p className="mt-3" style={{ fontFamily: "var(--mono)", fontSize: 22, color: "var(--a2)" }}>GPA {e.gpa}</p>
              </SpotCard>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}>
          <SpotCard className="p-6 h-full">
            <h3 className="font-semibold mb-4" style={{ color: "var(--a2)" }}>Awards &amp; Certifications</h3>
            <ul className="space-y-3 muted">
              {awards.map((a) => <li key={a} className="flex gap-3"><span style={{ color: "var(--a1)" }}>★</span>{a}</li>)}
            </ul>
          </SpotCard>
        </Reveal>
      </div>

      <Reveal className="mt-20 mb-8"><h2 className="text-3xl sm:text-4xl">Skills</h2></Reveal>
      <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" variants={stagger(0.07)} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
        {Object.entries(skills).map(([group, list]) => (
          <motion.div key={group} variants={item}>
            <SpotCard className="p-6 h-full">
              <h3 className="font-semibold mb-4" style={{ color: "var(--a2)" }}>{group}</h3>
              <div className="flex flex-wrap gap-2">{list.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </SpotCard>
          </motion.div>
        ))}
      </motion.div>
    </Page>
  );
}
