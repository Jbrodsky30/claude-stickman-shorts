import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./style";

/** Big words at the top for the first two seconds of a shot, e.g. TEN MINUTES EARLIER. */
export const Stamp: React.FC<{ text: string; tall: boolean }> = ({ text, tall }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const u = tall ? W / 1080 : W / 1920;
  const s = spring({ frame, fps, config: { stiffness: 260, damping: 18 } });
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [0, 4, 58, 68], [0, 1, 1, 0], { extrapolateRight: "clamp" }) }}>
      <div style={{ position: "absolute", left: "8%", right: "8%", top: H * (tall ? 0.14 : 0.08), textAlign: "center", fontFamily: FONT.caption, fontWeight: 900, fontSize: 104 * u, lineHeight: 1.04, color: "white", textTransform: "uppercase", textWrap: "balance", WebkitTextStroke: `${13 * u}px ${C.ink}`, paintOrder: "stroke fill", transform: `scale(${interpolate(s, [0, 1], [1.25, 1])})` } as React.CSSProperties}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** A text message sliding in at the top, like a phone notification. */
export const PhoneMessage: React.FC<{ from: string; text: string; at: number; tall: boolean }> = ({ from, text, at, tall }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  if (frame < at) return null;
  const u = tall ? W / 1080 : W / 1920;
  const s = spring({ frame: frame - at, fps, config: { stiffness: 200, damping: 20 } });
  const buzz = frame - at < 14 ? 6 * u * Math.sin((frame - at) * 2.4) : 0;
  return (
    <div style={{ position: "absolute", left: W / 2 - 430 * u, width: 860 * u, top: H * (tall ? 0.125 : 0.05), transform: `translate(${buzz}px,${(1 - s) * -300 * u}px)`, opacity: Math.min(1, s * 2), boxSizing: "border-box", background: "#f4f5f8", border: `${6 * u}px solid ${C.ink}`, borderRadius: 44 * u, padding: `${26 * u}px ${36 * u}px ${32 * u}px`, fontFamily: FONT.caption, color: C.ink, boxShadow: `0 ${14 * u}px 0 rgba(0,0,0,0.35)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 * u, fontWeight: 800, fontSize: 38 * u, color: "#4b5563" }}>
        <div style={{ width: 46 * u, height: 46 * u, borderRadius: 12 * u, background: "#35b759", border: `${4 * u}px solid ${C.ink}`, boxSizing: "border-box" }} />
        {from}
      </div>
      <div style={{ fontWeight: 900, fontSize: 50 * u, lineHeight: 1.12, marginTop: 12 * u }}>{text}</div>
    </div>
  );
};
