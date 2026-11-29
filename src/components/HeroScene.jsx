import React, { Suspense, lazy } from "react";

const Scene3D = lazy(() => import("./Scene3D"));

class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lazy-loaded so three.js never blocks first paint; silently skipped if WebGL is unavailable.
export default function HeroScene() {
  if (reduce) return null;
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <Boundary><Suspense fallback={null}><Scene3D /></Suspense></Boundary>
    </div>
  );
}
