import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./style";

/** Closing call to action: one big line on top, LIKE and SUBSCRIBE buttons in the caption area. */
export const Outro: React.FC<{ title: string; tall: boolean; buttonsTop: number }> = ({ title, tall, buttonsTop }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const pop = (at: number) => spring({ frame: frame - at, fps, config: { stiffness: 260, damping: 15 } });
  const u = tall ? W / 1080 : W / 1920;
  const outline = `${5 * u}px`;
  const button = (at: number, bg: string, icon: React.ReactNode, label: string) => {
    const s = pop(at);
    const pulse = 1 + 0.04 * Math.sin(Math.max(0, frame - at - 12) / 6);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 16 * u, background: bg, color: "white", border: `${outline} solid ${C.ink}`, borderRadius: 60 * u, padding: `${16 * u}px ${34 * u}px`, fontFamily: FONT.caption, fontWeight: 900, fontSize: 52 * u, transform: `scale(${s * pulse})`, opacity: Math.min(1, Math.max(0, s) * 2) }}>
        {icon}
        {label}
      </div>
    );
  };
  const svg = (d: string) => (
    <svg width={56 * u} height={56 * u} viewBox="0 0 24 24"><path d={d} fill="white" /></svg>
  );
  const s = pop(2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,6,14,0.75) 0%, rgba(8,6,14,0) 45%)" }} />
      <div style={{ position: "absolute", left: "6%", right: "6%", top: H * (tall ? 0.12 : 0.07), textAlign: "center", fontFamily: FONT.caption, fontWeight: 900, fontSize: (tall ? 122 : 116) * u, lineHeight: 1.02, color: "#ffd23f", textTransform: "uppercase", textWrap: "balance", WebkitTextStroke: `${14 * u}px ${C.ink}`, paintOrder: "stroke fill", transform: `scale(${interpolate(s, [0, 1], [1.4, 1])})`, opacity: Math.min(1, Math.max(0, s) * 2) } as React.CSSProperties}>
        {title}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: buttonsTop, display: "flex", justifyContent: "center", gap: 28 * u }}>
        {button(22, "#2f6fd6", svg("M2 10h4v11H2zM8 21h9c1 0 1.800-.6 2.100-1.500l2.600-7c.6-1.700-.6-3.500-2.400-3.500H14l1-4.500C15.300 3 14.300 2 13.200 2L8 9.500z"), "LIKE")}
        {button(34, "#d6343f", svg("M12 22a2.500 2.500 0 0 0 2.500-2.500h-5A2.500 2.500 0 0 0 12 22zm7-6V11c0-3.300-2-6-5.200-6.800V3.500a1.800 1.800 0 0 0-3.600 0v.7C7 5 5 7.700 5 11v5l-2 2v1h18v-1z"), "SUBSCRIBE")}
      </div>
    </AbsoluteFill>
  );
};
