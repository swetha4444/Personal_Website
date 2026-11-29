import React, { Suspense, lazy, useEffect, useState } from "react";
import WalkieIcon from "./WalkieIcon";

const WalkieScene = lazy(() => import("./WalkieScene"));
const URL_ = process.env.PUBLIC_URL + "/models/walkie_talkie.glb";

class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

// The chat button's picture: a spinning 3D walkie-talkie, or the flat SVG icon if the model is unavailable.
export default function WalkieLauncher() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    fetch(URL_, { method: "HEAD" })
      .then((r) => setReady(r.ok && !(r.headers.get("content-type") || "").includes("text/html")))
      .catch(() => setReady(false));
  }, []);
  const flat = <WalkieIcon className="text-white text-3xl" />;
  if (!ready) return flat;
  return (
    <span className="absolute pointer-events-none" style={{ inset: "-10px" }}>
      <Boundary fallback={flat}><Suspense fallback={flat}><WalkieScene url={URL_} /></Suspense></Boundary>
    </span>
  );
}
