import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, OrbitControls } from "@react-three/drei";

// 3D model of Swetha for the character card. It swings gently left and right on
// its own until someone drags it; dragging turns it a limited way either side.
function Model({ url, onReady, touched }) {
  const { scene } = useGLTF(url);
  const g = useRef();
  const ready = useRef(false);
  useFrame((s) => {
    if (!ready.current) { ready.current = true; onReady && onReady(); }
    if (!touched.current) g.current.rotation.y = Math.sin(s.clock.elapsedTime * 1.1) * 0.38;
  });
  return <group ref={g} position={[0.045, 0, 0]}><primitive object={scene} /></group>;
}

export default function PortraitScene({ url, onReady, onTouch }) {
  const touched = useRef(false);
  const start = () => { if (!touched.current) { touched.current = true; onTouch && onTouch(); } };
  return (
    <Canvas camera={{ position: [0, 0.07, 4.4], fov: 26 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }} style={{ cursor: "ew-resize", touchAction: "pan-y" }}>
      <ambientLight intensity={1.6} color="#ffe6d6" />
      <directionalLight position={[1.5, 2, 3]} intensity={3.2} color="#fff1e4" />
      <directionalLight position={[-2, 1, 1]} intensity={1.4} color="#ffb59a" />
      <directionalLight position={[0, 1, -3]} intensity={1.6} color="#ffb59a" />
      <pointLight position={[-1, 0.2, 1.5]} intensity={6} color="#ff3a4a" />
      <Suspense fallback={null}><Model url={url} onReady={onReady} touched={touched} /></Suspense>
      <OrbitControls target={[0, 0.07, 0]} enableZoom={false} enablePan={false}
        minPolarAngle={Math.PI / 2.1} maxPolarAngle={Math.PI / 2.1}
        minAzimuthAngle={-1.1} maxAzimuthAngle={1.1} onStart={start} />
    </Canvas>
  );
}
