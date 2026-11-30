import React from "react";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaGraduationCap } from "react-icons/fa";
import { publications, profile } from "../data/content";
import { Page, Reveal, SpotCard } from "../components/motion";

export default function Research() {
  return (
    <Page eyebrow="Chapter Five · Research" title="Publications" subtitle="Computer vision, NLP and compression research.">
      <div className="grid gap-6 max-w-4xl">
        {publications.map((p, i) => (
          <Reveal key={p.title} id={`pub-${i}`} delay={i * 0.05}>
            <SpotCard className="p-7 sm:p-8">
              <div className="flex items-center gap-3 mb-3">
                <span className="chip">{p.year}</span>
                <span className="muted text-sm">{p.journal}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold leading-snug">{p.title}</h2>
              <p className="text-sm mt-2" style={{ color: "var(--a2)" }}>{p.authors}</p>
              <p className="muted mt-4 leading-relaxed">{p.abstract}</p>
              <a href={p.link} target="_blank" rel="noreferrer" className="btn mt-6">Read paper <FaExternalLinkAlt size={11} /></a>
            </SpotCard>
          </Reveal>
        ))}
        <Reveal>
          <motion.a href={profile.scholar} target="_blank" rel="noreferrer" className="btn self-start" whileHover={{ x: 4 }}>
            <FaGraduationCap /> All on Google Scholar
          </motion.a>
        </Reveal>
      </div>
    </Page>
  );
}
