import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { experience } from "../data/content";
import { Page, Reveal, SpotCard } from "../components/motion";

export default function Experience() {
  const ref = React.useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 28 });
  return (
    <Page eyebrow="Chapter Three · Work" title="Experience" subtitle="From computer vision research to production LLM platforms and fintech APIs.">
      <div ref={ref} className="relative pl-8 sm:pl-12 max-w-4xl">
        <div className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px" style={{ background: "var(--border)" }} />
        <motion.div className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px origin-top" style={{ scaleY, background: "var(--grad)", boxShadow: "0 0 12px var(--a1)" }} />
        {experience.map((e, i) => (
          <Reveal key={e.id} className="relative mb-8">
            <span className="absolute -left-8 sm:-left-12 top-7 w-[15px] h-[15px] sm:w-[23px] sm:h-[23px] rounded-full" style={{ background: "var(--bg)", border: "3px solid var(--a2)", boxShadow: "0 0 0 6px rgba(255, 154, 61,0.12)" }} />
            <SpotCard className="p-6 sm:p-8">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold">{e.company}</h2>
                  <p className="gradient-text font-semibold mt-1">{e.role}</p>
                </div>
                <span className="chip self-start">{e.period}</span>
              </div>
              <ul className="mt-5 space-y-3 muted leading-relaxed">
                {e.description.map((d, k) => (
                  <li key={k} className="flex gap-3"><span style={{ color: "var(--a1)" }}>▹</span><span>{d}</span></li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 mt-5">{e.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </SpotCard>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
