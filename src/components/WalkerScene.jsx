import React, { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";

// Prefer a clip named idle/walk/stalk; otherwise the first one in the file.
const pickClip = (names) => names.find((n) => /idle|walk|stalk/i.test(n)) || names[0];

// One model standing at a page element (#anchorId): sized to its height, following the page as it scrolls.
function Walker({ url, anchorId, xFrac = 0.5, rotY = 0, size = 1, light = 0, lightColor = "#ffd7a6", rim = 0, still = false }) {
  const { scene, animations } = useGLTF(url);
  const group = useRef();
  const body = useRef();
  const fit = useRef(null);
  const frames = useRef(0);
  const { actions, names } = useAnimations(animations, body);
  const { viewport, gl } = useThree();

  useEffect(() => {
    if (still) { Object.values(actions).forEach((a) => a?.stop()); return; } // a still model never plays its animation
    const clip = actions[pickClip(names)];
    clip?.reset().fadeIn(0.4).play();
    return () => { clip?.fadeOut(0.2); };
  }, [actions, names, still]);

  useFrame(() => {
    const g = group.current;
    const b = body.current;

    // 1) After the animation has run a few frames, measure the real skinned height once
    //    (the file's bind pose is not the pose it actually plays) and normalise to 1 unit tall, feet at y = 0.
    if (!fit.current) {
      g.visible = false;
      g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
      b.scale.setScalar(1); b.position.set(0, 0, 0);
      if (++frames.current < 12) return;
      b.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(scene, true);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      if (!isFinite(size.y) || size.y <= 0) { frames.current = 0; return; }
      const k = 1 / size.y;
      fit.current = { k, pos: [-center.x * k, -box.min.y * k, -center.z * k] };
    }
    b.scale.setScalar(fit.current.k);
    b.position.set(...fit.current.pos);

    // 2) Stand in the reserved column left of the name (#hero-monster), following the page as it scrolls.
    const el = document.getElementById(anchorId);
    const r = el && el.getBoundingClientRect();
    if (!r || r.width < 10) { g.visible = false; return; }
    const c = gl.domElement.getBoundingClientRect();
    const unitsPerPx = viewport.height / c.height;
    g.visible = true;
    g.scale.setScalar(r.height * unitsPerPx * size);
    g.position.set(
      ((r.left + r.width * xFrac - c.left) / c.width - 0.5) * viewport.width,
      -((r.bottom - c.top) / c.height - 0.5) * viewport.height,
      0
    );
    g.rotation.y = rotY;
  });

  return (
    <group ref={group} visible={false}>
      {/* optional warm light that travels with the model, to lift dark scenes */}
      {light > 0 && <pointLight position={[0, 0.7, 1.3]} intensity={light} color={lightColor} distance={0} decay={2} />}
      {rim > 0 && <pointLight position={[-0.9, 0.9, -0.5]} intensity={rim} color="#ff1f35" distance={0} decay={2} />}
      <group ref={body}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

export default function WalkerScene({ models }) {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 38 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} style={{ pointerEvents: "none" }}>
      <ambientLight intensity={0.3} color="#ff7a7a" />
      <directionalLight position={[3, 5, 4]} intensity={1.3} color="#ffd9cc" />
      <pointLight position={[0, 1, 2.5]} intensity={7} color="#ff2a3d" />
      {models.map((m) => (
        <Suspense key={m.url} fallback={null}><Walker {...m} /></Suspense>
      ))}
    </Canvas>
  );
}
