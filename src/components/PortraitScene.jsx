import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, OrbitControls } from "@react-three/drei";

// 3D model of Swetha for the character card. Drag to spin it around.
function Model({ url, onReady }) {
  const { scene } = useGLTF(url);
  const ready = useRef(false);
  useFrame(() => { if (!ready.current) { ready.current = true; onReady && onReady(); } });
  return <group position={[0.045, -0.04, 0]}><primitive object={scene} /></group>;
}

export default function PortraitScene({ url, onReady }) {
  return (
    <Canvas camera={{ position: [0, 0.05, 4.7], fov: 26 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }} style={{ cursor: "grab", touchAction: "pan-y" }}>
      <ambientLight intensity={1.6} color="#ffe6d6" />
      <directionalLight position={[1.5, 2, 3]} intensity={3.2} color="#fff1e4" />
      <directionalLight position={[-2, 1, 1]} intensity={1.4} color="#ffb59a" />
      <directionalLight position={[0, 1, -3]} intensity={1.6} color="#ffb59a" />
      <pointLight position={[-1, 0.2, 1.5]} intensity={6} color="#ff3a4a" />
      <Suspense fallback={null}><Model url={url} onReady={onReady} /></Suspense>
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 2.3} maxPolarAngle={Math.PI / 1.8} />
    </Canvas>
  );
}
