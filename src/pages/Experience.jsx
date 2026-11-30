import React from "react";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import { useScroll, useSpring } from "framer-motion";
import { experience } from "../data/content";
import TimelineVine from "../components/TimelineVine";
import { Page, Reveal, SpotCard } from "../components/motion";

// wraps numbers and metrics (95.3%, 40x, 102) so results stand out when skimming
const hl = (t) => t.split(/(\b\d[\d,.]*[%x+]?)/g).map((x, i) => (i % 2 ? <b key={i} className="hl">{x}</b> : x));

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
              <div className="exp-tag">CASE FILE {String(i + 1).padStart(2, "0")}<span className="exp-stamp">{e.period}</span></div>
              <h2 className="dossier-title mt-3" style={{ fontSize: "2rem", lineHeight: 1.15 }}>{e.company}</h2>
              <p className="exp-role">{e.role}</p>
              <ul className="mt-6 space-y-4 dossier-body">
                {e.description.map((d, k) => (
                  <li key={k} className="flex gap-3"><span style={{ color: "#ff6a5a", fontWeight: 700 }}>&gt;</span><span>{hl(d)}</span></li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 mt-6 pt-5 exp-skills">{e.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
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
