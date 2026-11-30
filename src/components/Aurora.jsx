import React, { useEffect, useRef } from "react";

// Upside Down backdrop: drifting red fog, floating spores, scanlines and the odd lightning flash.
export default function Aurora() {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const flashRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    let raf;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${e.clientX}px`);
        el.style.setProperty("--my", `${e.clientY}px`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  // spores
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, raf;
    const dpr = 1;
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const count = Math.min(40, Math.floor((window.innerWidth * window.innerHeight) / 30000));
    const spores = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      r: Math.random() * 2.2 + 0.4, vy: Math.random() * 0.35 + 0.08, ph: Math.random() * 6.28,
      sway: Math.random() * 0.6 + 0.2, hot: Math.random() < 0.25,
    }));
    const mk = (c) => {
      const k = document.createElement("canvas"); k.width = k.height = 32;
      const x = k.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g; x.fillRect(0, 0, 32, 32); return k;
    };
    const sprites = [mk("255,90,70"), mk("255,230,220")];
    const draw = (t) => {
      if (document.hidden) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);
      for (const s of spores) {
        s.y -= s.vy; s.x += Math.sin(t / 1800 + s.ph) * s.sway * 0.4;
        if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
        const a = 0.25 + 0.35 * Math.sin(t / 900 + s.ph);
        ctx.globalAlpha = Math.max(a, 0.05);
        const d = s.r * 10;
        ctx.drawImage(s.hot ? sprites[0] : sprites[1], s.x - d / 2, s.y - d / 2, d, d);
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  // lightning
  useEffect(() => {
    let timer;
    const strike = () => {
      const f = flashRef.current;
      if (f) { f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); }
      timer = setTimeout(strike, 9000 + Math.random() * 14000);
    };
    timer = setTimeout(strike, 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="aurora" ref={ref} aria-hidden="true">
      <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
      <canvas ref={canvasRef} />
      <div className="spot" /><div className="flash" ref={flashRef} />
      <div className="scan" /><div className="roll" /><div className="grain" /><div className="vignette" />
    </div>
  );
}
