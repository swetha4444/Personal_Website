import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

// "Dusty": a small retro CRT-head robot that is the voice guide's face, in Dustin's cap, with Eleven's nosebleed
// (when it "uses its powers" to think) and a Hellfire Club d20. Built from simple shapes (no model file).
//  speaking  -> the mouth bars dance        listening -> eyes turn cold teal and widen
//  thinking  -> eyes look up, mouth blinks  idle      -> slow blinks, head follows the pointer
const COLORS = { idle: "#ff5a3d", speaking: "#ffb347", listening: "#2de2e6", thinking: "#ff8a5a", paused: "#a99a98" };
const damp = THREE.MathUtils.damp;

// The Hellfire Club tee, drawn once on a canvas: black shirt, red flames, "HELLFIRE CLUB".
function useShirt() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 320;
    const x = c.getContext("2d");
    x.fillStyle = "#0c0506"; x.fillRect(0, 0, 512, 320);
    // flames
    const flame = (cx, base, h, w, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(cx - w, base); x.quadraticCurveTo(cx - w * 0.9, base - h * 0.5, cx, base - h); x.quadraticCurveTo(cx + w * 0.9, base - h * 0.5, cx + w, base); x.closePath(); x.fill(); };
    flame(256, 170, 120, 60, "#d11a22"); flame(210, 170, 80, 36, "#e8402a"); flame(302, 170, 90, 38, "#e8402a"); flame(256, 170, 70, 30, "#ffb347");
    x.fillStyle = "#d11a22"; x.textAlign = "center";
    x.font = "bold 76px 'Special Elite', 'Courier New', monospace"; x.fillText("HELLFIRE", 256, 245);
    x.font = "bold 58px 'Special Elite', 'Courier New', monospace"; x.fillText("CLUB", 256, 300);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

function Bot({ status, pointer }) {
  const shirt = useShirt();
  const group = useRef();
  const head = useRef();
  const eyes = useRef([]);
  const bars = useRef([]);
  const bulb = useRef();
  const drip = useRef();
  const die = useRef();
  const glow = useRef();
  const col = useRef(new THREE.Color(COLORS.idle));

  useFrame((st, dt) => {
    const t = st.clock.elapsedTime;
    const live = status === "speaking";
    group.current.position.y = Math.sin(t * 1.6) * 0.05;
    // the head follows the pointer; while thinking it tilts up
    const tx = pointer.current.x * 0.5, ty = status === "thinking" ? 0.35 : -pointer.current.y * 0.3;
    head.current.rotation.y = damp(head.current.rotation.y, tx, 6, dt);
    head.current.rotation.x = damp(head.current.rotation.x, ty, 6, dt);
    head.current.rotation.z = damp(head.current.rotation.z, live ? Math.sin(t * 3) * 0.05 : 0, 6, dt);
    // colour of eyes / mouth follows the mood
    col.current.lerp(new THREE.Color(COLORS[status] || COLORS.idle), Math.min(1, dt * 8));
    const blink = t % 4 < 0.13 ? 0.12 : 1;
    const wide = status === "listening" ? 1.25 : 1;
    eyes.current.forEach((e, i) => {
      if (!e) return;
      e.scale.set(wide, blink * wide, 1);
      e.material.color.copy(col.current); e.material.emissive.copy(col.current);
      e.material.emissiveIntensity = 1.4 + Math.sin(t * 2 + i) * 0.2;
    });
    bars.current.forEach((b, i) => {
      if (!b) return;
      const talk = live ? 0.05 + Math.abs(Math.sin(t * 13 + i * 1.9)) * 0.2 * (0.55 + 0.45 * Math.sin(t * 4.3 + i)) : status === "thinking" ? 0.03 + (Math.sin(t * 6 - i) > 0.4 ? 0.06 : 0) : 0.035;
      b.scale.y = damp(b.scale.y, talk / 0.04, 18, dt);
      b.material.color.copy(col.current); b.material.emissive.copy(col.current);
    });
    // the Christmas-light bulb on the antenna flickers
    bulb.current.material.emissiveIntensity = 1.6 + Math.sin(t * 23) * Math.sin(t * 7) * 1.1;
    // Eleven's nosebleed: while thinking, a drop grows and falls
    const dr = drip.current;
    if (status === "thinking") { const k = (t * 0.9) % 1; dr.scale.y = Math.min(1, k * 2.2); dr.position.y = 0.0 - k * 0.1; dr.visible = true; }
    else dr.visible = false;
    // the d20 floats beside him and spins faster while he talks
    die.current.rotation.x += dt * (live ? 2.4 : 0.6); die.current.rotation.y += dt * (live ? 3 : 0.9);
    die.current.position.y = -0.55 + Math.sin(t * 1.9) * 0.08;
    glow.current.intensity = (live ? 3.2 : 1.8) + Math.sin(t * 9) * 0.3;
  });

  const metal = { color: "#5a4143", metalness: 0.45, roughness: 0.4 };
  return (
    <group ref={group}>
      <pointLight ref={glow} position={[0, 0.2, 2.4]} color="#ff4a3d" intensity={1.8} distance={7} />
      {/* body */}
      <RoundedBox args={[1.25, 0.78, 0.85]} radius={0.16} smoothness={4} position={[0, -1.15, 0]}><meshStandardMaterial {...metal} /></RoundedBox>
      {/* Hellfire Club tee */}
      <mesh position={[0, -1.15, 0.435]}><planeGeometry args={[1.12, 0.7]} /><meshStandardMaterial map={shirt} emissiveMap={shirt} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.9} /></mesh>
      <mesh position={[0, -0.7, 0]}><cylinderGeometry args={[0.2, 0.28, 0.2, 16]} /><meshStandardMaterial color="#3a2628" metalness={0.5} roughness={0.5} /></mesh>
      {/* head */}
      <group ref={head} position={[0, 0.1, 0]}>
        <RoundedBox args={[1.75, 1.35, 1.15]} radius={0.22} smoothness={5}><meshStandardMaterial {...metal} /></RoundedBox>
        {/* CRT screen */}
        <RoundedBox args={[1.38, 0.98, 0.06]} radius={0.12} smoothness={4} position={[0, 0, 0.58]}>
          <meshStandardMaterial color="#060203" metalness={0.9} roughness={0.12} emissive="#2a0508" emissiveIntensity={0.7} />
        </RoundedBox>
        {[-1, 1].map((s, i) => (
          <mesh key={s} ref={(m) => (eyes.current[i] = m)} position={[s * 0.38, 0.14, 0.63]}>
            <boxGeometry args={[0.24, 0.3, 0.04]} />
            <meshStandardMaterial color={COLORS.idle} emissive={COLORS.idle} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} ref={(m) => (bars.current[i] = m)} position={[(i - 2) * 0.19, -0.26, 0.63]}>
            <boxGeometry args={[0.1, 0.04, 0.04]} />
            <meshStandardMaterial color={COLORS.idle} emissive={COLORS.idle} emissiveIntensity={1.3} toneMapped={false} />
          </mesh>
        ))}
        {/* headphones */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh><cylinderGeometry args={[0.3, 0.3, 0.18, 24]} /><meshStandardMaterial {...metal} /></mesh>
            <mesh position={[0, s * 0.01 + 0.1, 0]}><torusGeometry args={[0.18, 0.03, 12, 28]} /><meshStandardMaterial color="#ff2a3d" emissive="#ff2a3d" emissiveIntensity={1.4} toneMapped={false} /></mesh>
          </group>
        ))}
        {/* Dustin's cap: red crown, cream front panel, curved brim, and the flickering bulb as its button */}
        <mesh position={[0, 0.6, -0.02]} scale={[1, 0.62, 0.82]}>
          <sphereGeometry args={[0.92, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c2171f" roughness={0.65} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.8, 0.585]} rotation={[-0.62, 0, 0]}>
          <planeGeometry args={[0.62, 0.36]} />
          <meshStandardMaterial color="#efe3c4" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.66, 0.5]} rotation={[0.12, 0, 0]}>
          <cylinderGeometry args={[0.82, 0.82, 0.05, 28, 1, false, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color="#9c1219" roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={bulb} position={[0, 1.17, 0]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color="#ffd27a" emissive="#ff5a1f" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        {/* Eleven's nosebleed */}
        <mesh ref={drip} position={[0, 0, 0.64]} visible={false}>
          <boxGeometry args={[0.05, 0.1, 0.03]} />
          <meshStandardMaterial color="#ff1f2f" emissive="#ff1f2f" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>
      {/* Hellfire Club d20 */}
      <mesh ref={die} position={[1.15, -0.55, 0.3]}>
        <icosahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#ffb347" emissive="#a8310a" emissiveIntensity={0.7} flatShading metalness={0.3} roughness={0.35} />
      </mesh>
    </group>
  );
}

export default function AssistantBot({ status = "idle", size = 84, className = "" }) {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e) => { pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className={className} style={{ width: size, height: size, flex: "none" }} aria-hidden="true">
      <Canvas camera={{ position: [0, -0.1, 5.0], fov: 34 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} style={{ pointerEvents: "none" }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 3, 4]} intensity={1.1} color="#ffd9c8" />
        <directionalLight position={[-3, 1, -2]} intensity={1.1} color="#2de2e6" />
        <directionalLight position={[3, -1, 2]} intensity={0.7} color="#ff6a5a" />
        <Bot status={status} pointer={pointer} />
      </Canvas>
    </div>
  );
}
