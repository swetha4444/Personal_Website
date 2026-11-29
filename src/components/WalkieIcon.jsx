import React from "react";

// Small retro walkie-talkie icon (antenna, knob, display with a blinking LED, speaker slots).
export default function WalkieIcon({ className = "", size = "1em" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="7.5" y1="2.2" x2="7.5" y2="6" />
      <circle cx="7.5" cy="1.9" r=".7" fill="currentColor" stroke="none" />
      <rect x="4.5" y="6" width="15" height="16" rx="2.6" />
      <circle cx="16.2" cy="4.1" r="1.3" />
      <rect x="8" y="9" width="8" height="4.6" rx="1" fill="currentColor" fillOpacity=".22" strokeWidth="1.2" />
      <circle className="rec-dot" cx="9.6" cy="10.4" r=".75" fill="#ff5a5a" stroke="none" />
      <line x1="8" y1="16.2" x2="16" y2="16.2" strokeWidth="1.3" />
      <line x1="8" y1="18.2" x2="16" y2="18.2" strokeWidth="1.3" />
      <line x1="8" y1="20.2" x2="16" y2="20.2" strokeWidth="1.3" />
    </svg>
  );
}
