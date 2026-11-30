import React, { Suspense, lazy, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const WalkerScene = lazy(() => import("./WalkerScene"));
const base = process.env.PUBLIC_URL + "/models/";

// Real 3D characters standing at spots reserved on the home page. A model is used only if its file exists.
//  - Demogorgon: left of the name in the hero, playing its animation.
//  - Vecna: left of "Where AI meets engineering", so he comes into view as you scroll.
//  - Castle Byers: beside "Let's open a gate", at the bottom of the page.
const CANDIDATES = [
  { url: base + "demogorgon.glb", anchorId: "hero-monster", xFrac: 0.62, rotY: 0.3 },
  { url: base + "vecna.glb", anchorId: "vecna-spot", xFrac: 0.5, rotY: 0.4 },
  { url: base + "castle_byers.glb", anchorId: "castle-spot", xFrac: 0.46, rotY: -0.5, size: 0.92, light: 7, lightColor: "#ff2a3d", rim: 9, still: true },
];

class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function DemogorgonLayer() {
  const [models, setModels] = useState([]);
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    Promise.all(
      CANDIDATES.map((m) =>
        fetch(m.url, { method: "HEAD" })
          .then((r) => r.ok && !(r.headers.get("content-type") || "").includes("text/html"))
          .catch(() => false)
      )
    ).then((ok) => alive && setModels(CANDIDATES.filter((_, i) => ok[i])));
    return () => { alive = false; };
  }, []);
  if (!models.length || pathname !== "/") return null; // only the home page has spots reserved
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 6 }} aria-hidden="true">
      <Boundary><Suspense fallback={null}><WalkerScene models={models} /></Suspense></Boundary>
    </div>
  );
}
