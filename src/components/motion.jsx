import React, { useRef } from "react";
import AlphabetWall from "./AlphabetWall";
import { motion, useMotionValue, useSpring } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

// Fade/slide/unblur in when scrolled into view.
export function Reveal({ children, delay = 0, y = 28, className = "", as = "div", id }) {
  const Tag = motion[as];
  return (
    <Tag
      id={id}
      className={className}
      style={{ transformPerspective: 1100, transformOrigin: "50% 100%" }}
      initial={{ opacity: 0, y, rotateX: 16, scale: 0.97, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </Tag>
  );
}

export const stagger = (s = 0.08) => ({ hidden: {}, show: { transition: { staggerChildren: s } } });
export const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

// Pointer-driven 3D tilt (springy, resets on leave).
function useTilt(max) {
  const rx = useSpring(0, { stiffness: 160, damping: 16 });
  const ry = useSpring(0, { stiffness: 160, damping: 16 });
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
  };
  const leave = () => { rx.set(0); ry.set(0); };
  return { rx, ry, move, leave };
}

export function Tilt({ children, max = 10, className = "", style }) {
  const { rx, ry, move, leave } = useTilt(max);
  return (
    <motion.div className={className} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900, ...style }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.div>
  );
}

// Card with a pointer-following spotlight and 3D tilt.
export function SpotCard({ children, className = "", onClick, as = "div", tilt = 6, ...rest }) {
  const Tag = motion[as];
  const { rx, ry, move, leave } = useTilt(tilt);
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
    move(e);
  };
  return (
    <Tag
      className={`glass spot-card ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={onMove}
      onPointerLeave={leave}
      onClick={onClick}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Element gently pulled toward the cursor.
export function Magnetic({ children, strength = 0.25 }) {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => { x.set(0); y.set(0); };
  return (
    <motion.div ref={ref} style={{ x, y, display: "inline-block" }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.div>
  );
}

// Standard page header + container with enter/exit transition.
export function Page({ eyebrow, title, subtitle, children }) {
  return (
    <motion.main
      className="max-w-6xl mx-auto px-5 sm:px-8 pt-36 pb-24"
      initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
      transition={{ duration: 0.55, ease }}
    >
      <header className="mb-12 max-w-2xl">
        <AlphabetWall text={eyebrow} className="mb-6" />
        <h1 className="text-4xl sm:text-6xl font-bold leading-tight">{title}</h1>
        {subtitle && <p className="muted mt-4 text-lg">{subtitle}</p>}
      </header>
      {children}
    </motion.main>
  );
}
