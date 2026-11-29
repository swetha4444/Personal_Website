import React, { Suspense, lazy, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const WalkerScene = lazy(() => import("./WalkerScene"));
const URL_ = process.env.PUBLIC_URL + "/models/demogorgon.glb";

class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

// A real 3D Demogorgon standing in the corner of every page, playing its animation.
// Renders only if public/models/demogorgon.glb exists (and motion isn't reduced).
export default function DemogorgonLayer() {
  const [ready, setReady] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    fetch(URL_, { method: "HEAD" })
      .then((r) => setReady(r.ok && !(r.headers.get("content-type") || "").includes("text/html")))
      .catch(() => setReady(false));
  }, []);
  if (!ready || pathname !== "/") return null; // only the home hero has a spot reserved for it
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 6 }} aria-hidden="true">
      <Boundary><Suspense fallback={null}><WalkerScene url={URL_} /></Suspense></Boundary>
    </div>
  );
}
