import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./style";

/** Moving film grain. Sits on top of everything, very low opacity. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const seed = Math.floor(frame / 2) % 50; // new grain every 2 frames
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg width={width} height={height}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Soft round light (torches, magic, sun haze). Use inside an <svg>. */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; strength?: number; id: string }> = ({ x, y, r, color, strength = 0.6, id }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={strength} />
        <stop offset="0.45" stopColor={color} stopOpacity={strength * 0.35} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

/** Slowly turning light rays around a point (power up, reveal). Use inside an <svg>. */
export const LightRays: React.FC<{ x: number; y: number; len: number; color: string; count?: number; t: number; opacity?: number }> = ({ x, y, len, color, count = 10, t, opacity = 0.8 }) => (
  <g style={{ mixBlendMode: "screen" }} opacity={opacity}>
    {Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + t * 0.4 + random(`ray${i}`) * 0.3;
      const l = len * (0.7 + random(`rl${i}`) * 0.5);
      return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * l} y2={y + Math.sin(a) * l} stroke={color} strokeWidth={len * 0.012} strokeLinecap="round" opacity={0.55 + 0.45 * Math.sin(t * 3 + i)} />;
    })}
  </g>
);

/** Corner timer card: label + live countdown (seconds). */
export const TimerCard: React.FC<{ label: string; from: number; accent?: string; right?: number; top?: number }> = ({ label, from, accent = C.alertRed, right, top }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const left = Math.max(0, from - frame / fps);
  const m = Math.floor(left / 60);
  const sec = Math.floor(left % 60);
  const u = Math.min(width, height) / 1080; // size unit
  const pulse = left < 4 ? 1 + 0.04 * Math.sin(frame / 2) : 1;
  const pop = interpolate(frame, [0, 8], [0.6, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute", right: right ?? 36 * u, top: top ?? 36 * u, padding: `${14 * u}px ${34 * u}px`, borderRadius: 18 * u,
        background: "rgba(14,14,24,0.86)", border: `${4 * u}px solid ${accent}`, textAlign: "center", transform: `scale(${pop * pulse})`, transformOrigin: "top right",
      }}
    >
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 26 * u, letterSpacing: 1, color: "#e9e6f2" }}>{label}</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 62 * u, lineHeight: 1.05, color: accent }}>{`${m}:${String(sec).padStart(2, "0")}`}</div>
    </div>
  );
};
