import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./style";

/** Big words at the top for the first two seconds of a shot, e.g. TEN MINUTES EARLIER. */
export const Stamp: React.FC<{ text: string; tall: boolean; y?: number }> = ({ text, tall, y }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const u = tall ? W / 1080 : W / 1920;
  const s = spring({ frame, fps, config: { stiffness: 260, damping: 18 } });
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [0, 4, 58, 68], [0, 1, 1, 0], { extrapolateRight: "clamp" }) }}>
      <div style={{ position: "absolute", left: "8%", right: "8%", top: H * (y ?? (tall ? 0.14 : 0.08)), textAlign: "center", fontFamily: FONT.caption, fontWeight: 900, fontSize: (y ? 124 : 104) * u, lineHeight: 1.04, color: "white", textTransform: "uppercase", textWrap: "balance", WebkitTextStroke: `${13 * u}px ${C.ink}`, paintOrder: "stroke fill", transform: `scale(${interpolate(s, [0, 1], [1.25, 1])})` } as React.CSSProperties}>
        {text.split("|").map((line, i) => <div key={i} style={{ color: i ? "#ffd84d" : "white" }}>{line}</div>)}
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

/** Name over level, like a video game tag. roll = frames since the number began to spin, rollEnd = frames since it stopped. */
export const LevelTag: React.FC<{ x: number; y: number; k: number; name: string; lv: string; big?: boolean; t: number; roll?: number; rollEnd?: number; end?: string }> = ({ x, y, k, name, lv, big, t, roll = -1, rollEnd, end }) => {
  const pop = t < 3 ? 0.4 + 0.25 * t : t < 7 ? 1.15 - 0.0375 * (t - 3) : 1;
  const spinning = roll >= 0 && (rollEnd === undefined || rollEnd < 0);
  const text = spinning ? (roll > 26 ? "LV. ??" : `LV. ${(Math.floor(roll / 2) * 37 + 13) % 90 + 10}`) : rollEnd !== undefined && rollEnd >= 0 ? end ?? lv : lv;
  const w = Math.max(210, name.length * 17 + 52);
  const jolt = spinning ? Math.sin(roll * 2.1) * 5 : 0;
  return (
    <g transform={`translate(${x + jolt * k},${y}) scale(${k * pop * (spinning ? 1.18 : 1)})`} textAnchor="middle">
      <rect x={-w / 2} y={-56} width={w} height={108} rx={12} fill="#17131f" stroke={spinning ? "#5fe3d0" : big ? "#ff5a4f" : "#9fb4c4"} strokeWidth={7} />
      <text y={-22} fontFamily={FONT.caption} fontWeight={900} fontSize={25} fill="#ffffff">{name}</text>
      <text y={36} fontFamily={FONT.caption} fontWeight={900} fontSize={50} fill={spinning ? "#5fe3d0" : big ? "#ffe03d" : "#dfe8ee"}>{text}</text>
    </g>
  );
};

/** One bright blink and lines rushing at the middle. t = frames since the hit. */
export const SpeedLines: React.FC<{ W: number; H: number; t: number; color: string }> = ({ W, H, t, color }) => {
  if (t < 0 || t > 11) return null;
  const fade = 1 - t / 12;
  return (
    <g>
      {t < 3 ? <rect x={-W} y={-H} width={W * 3} height={H * 3} fill={color} opacity={[0.85, 0.5, 0.2][t]} /> : null}
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2 + ((i * 37) % 10) / 60, r0 = Math.max(W, H) * (0.36 + ((i * 53) % 17) / 90 + t * 0.012), r1 = Math.max(W, H) * 0.95, w = 0.008 + ((i * 29) % 7) / 700;
        const p = (r: number, o: number) => `${W / 2 + Math.cos(a + o) * r},${H / 2 + Math.sin(a + o) * r * 0.8}`;
        return <path key={i} d={`M${p(r0, 0)} L${p(r1, -w)} L${p(r1, w)}Z`} fill={color} opacity={0.8 * fade} />;
      })}
    </g>
  );
};
