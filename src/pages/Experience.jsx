import React from "react";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import { useScroll, useSpring } from "framer-motion";
import { experience } from "../data/content";
import TimelineVine from "../components/TimelineVine";
import { Page, Reveal, SpotCard } from "../components/motion";

export default function Experience() {
  const ref = React.useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 28 });
  return (
    <Page eyebrow="Chapter Three · Work" title="Experience" subtitle="From computer vision research to production LLM platforms and fintech APIs.">
      <div ref={ref} className="relative pl-8 sm:pl-12 max-w-4xl">
        <TimelineVine progress={scaleY} />
        {experience.map((e, i) => (
          <Reveal key={e.id} id={`job-${e.id}`} className="relative mb-8">
            <span className="spore left-[-31px] sm:left-[-47px]" style={{ top: 26 }} aria-hidden="true" />
            <SpotCard className="p-6 sm:p-8 dossier" tilt={2}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="dossier-title" style={{ fontSize: "1.6rem" }}>{e.company}</h2>
                <span className="dossier-date">[{e.period}]</span>
              </div>
              <p className="dossier-role">ROLE: {e.role}</p>
              <ul className="mt-5 space-y-3 dossier-body">
                {e.description.map((d, k) => (
                  <li key={k} className="flex gap-3"><span style={{ color: "var(--a1)" }}>&gt;</span><span>{d}</span></li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 mt-5">{e.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              {e.links && (
                <div className="flex flex-wrap gap-3 mt-5">
                  {e.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn" style={{ padding: "5px 14px", fontSize: 17 }}>
                      {l.href.includes("github.com") ? <FaGithub size={13} /> : <FaExternalLinkAlt size={11} />} {l.label}
                    </a>
                  ))}
                </div>
              )}
            </SpotCard>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
