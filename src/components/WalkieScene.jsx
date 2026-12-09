import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// The walkie-talkie slowly spins and bobs inside the chat button.
function Walkie({ url }) {
  const { scene } = useGLTF(url);
  const spin = useRef();
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const k = 2.35 / (Math.max(size.x, size.y, size.z) || 1);
    return { k, pos: [-c.x * k, -c.y * k, -c.z * k] };
  }, [scene]);
  useFrame((s, dt) => {
    spin.current.rotation.y += dt * 0.9;
    spin.current.position.y = Math.sin(s.clock.elapsedTime * 1.6) * 0.06;
  });
  return (
    <group ref={spin} rotation={[0.18, 0, -0.12]}>
      <group scale={fit.k} position={fit.pos}><primitive object={scene} /></group>
    </group>
  );
}

export default function WalkieScene({ url }) {
  return (
    <Canvas camera={{ position: [0, 0, 4.1], fov: 38 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }} style={{ pointerEvents: "none" }}>
      <ambientLight intensity={3} color="#ffd9d2" />
      <directionalLight position={[2, 3, 3]} intensity={5} color="#fff4ec" />
      <directionalLight position={[-3, 1, 2]} intensity={2.5} color="#ffd0c8" />
      <pointLight position={[-2, -1, 2]} intensity={30} color="#ff3a4a" />
      <pointLight position={[2, 1.5, -2]} intensity={22} color="#ff7a4a" />
      <Suspense fallback={null}><Walkie url={url} /></Suspense>
    </Canvas>
  );
}
