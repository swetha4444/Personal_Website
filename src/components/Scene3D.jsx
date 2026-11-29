import React, { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

const hot = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k); // gentle: close to 1 so bloom stays subtle

// Spiral galaxy of embers swirling around the gate.
function Vortex({ count = 2200 }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.65) * 7.5 + 0.8;
      const ang = r * 0.85 + (i % 3) * 2.094 + (Math.random() - 0.5) * 0.7;
      p[i * 3] = Math.cos(ang) * r;
      p[i * 3 + 1] = (Math.random() - 0.5) * Math.max(0.3, 2.6 - r * 0.25);
      p[i * 3 + 2] = Math.sin(ang) * r;
      const k = Math.random();
      col.set(k < 0.2 ? "#ffb347" : k < 0.6 ? "#ff2a3d" : "#ff6a4d").multiplyScalar(0.95);
      col.toArray(c, i * 3);
    }
    return { positions: p, colors: c };
  }, [count]);
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.07; });
  return (
    <points ref={ref} rotation={[0.55, 0, 0.18]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} vertexColors transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation toneMapped={false} />
    </points>
  );
}

// Three counter-rotating rings and a wireframe core: the Upside Down gate.
function Gate() {
  const group = useRef();
  const colors = useMemo(() => [hot("#c4202f", 0.85), hot("#c98a3a", 0.8), hot("#c4202f", 0.85)], []);
  const core = useMemo(() => hot("#c4202f", 1.2), []);
  useFrame((s, dt) => {
    group.current.children.forEach((m, i) => {
      if (i < 3) {
        m.rotation.x += dt * (0.28 + i * 0.12) * (i % 2 ? -1 : 1);
        m.rotation.y += dt * (0.2 + i * 0.1);
      } else {
        m.rotation.y -= dt * 0.5; m.rotation.x += dt * 0.3;
        const k = 1 + Math.sin(s.clock.elapsedTime * 2) * 0.07;
        m.scale.setScalar(k);
      }
    });
    group.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.12;
  });
  return (
    <group ref={group}>
      {[1.35, 1.9, 2.5].map((r, i) => (
        <mesh key={r}>
          <torusGeometry args={[r, 0.016 + i * 0.004, 16, 180]} />
          <meshBasicMaterial color={colors[i]} toneMapped={false} />
        </mesh>
      ))}
      <mesh>
        <icosahedronGeometry args={[0.6, 1]} />
        <meshBasicMaterial color={core} wireframe toneMapped={false} />
      </mesh>
    </group>
  );
}

// Keeps the gate centered on the portrait (#hero-photo) and eases the camera toward the pointer.
function Rig({ pointer }) {
  const { viewport, camera, gl } = useThree();
  const wide = viewport.width / viewport.height > 1.1;
  const group = useRef();
  useFrame((_, dt) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 1.1, 2.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.current.y * 0.7, 2.5, dt);
    camera.lookAt(0, 0, 0);
    const g = group.current;
    if (!g) return;
    const el = document.getElementById("hero-photo");
    if (el) {
      const r = el.getBoundingClientRect();
      const c = gl.domElement.getBoundingClientRect();
      const tx = ((r.left + r.width / 2 - c.left) / c.width - 0.5) * viewport.width;
      const ty = -((r.top + r.height / 2 - c.top) / c.height - 0.5) * viewport.height;
      g.position.x = THREE.MathUtils.damp(g.position.x, tx, 8, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, ty, 8, dt);
    }
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.current.x * 0.35, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.current.y * 0.25, 3, dt);
  });
  return (
    <group ref={group} scale={wide ? 1 : 0.6}>
      <Gate />
      <Vortex />
    </group>
  );
}

export default function Scene3D() {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <Canvas camera={{ position: [0, 0, 7.5], fov: 50 }} dpr={[1, 1.5]} gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }} style={{ pointerEvents: "none" }}>
      <Rig pointer={pointer} />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.4} luminanceThreshold={0.5} luminanceSmoothing={0.5} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
