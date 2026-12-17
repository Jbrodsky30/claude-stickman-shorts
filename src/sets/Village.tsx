import React from "react";
import { C } from "../kit/style";

/** PLACEHOLDER set: hillside village at golden hour, in 4 parallax layers. Coordinates scale with the frame. */
const P = {
  skyTop: "#f6dcae", skyLow: "#eba878", sun: "#fff3cf",
  farHill: "#8c6f8f", nearHill: "#6c5476",
  wallA: "#c9a27a", wallB: "#b48a66", stone: "#a7a2a6", roofA: "#8f3f32", roofB: "#6e3a2c", door: "#4a2c22", window: "#ffd27a",
  road: "#a8855f", roadEdge: "#8a6a48", fence: "#6b4a33",
};

const House: React.FC<{ x: number; base: number; w: number; h: number; wall: string; roof: string; stone?: boolean }> = ({ x, base, w, h, wall, roof, stone }) => {
  const ink = C.ink;
  const sw = Math.max(2, w * 0.035);
  const top = base - h;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={stone ? "url(#stoneTex)" : wall} stroke={ink} strokeWidth={sw} />
      <path d={`M${x - w * 0.12},${top} L${x + w / 2},${top - h * 0.62} L${x + w * 1.12},${top}Z`} fill={roof} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={x + w * 0.4} y={base - h * 0.5} width={w * 0.22} height={h * 0.5} fill={P.door} stroke={ink} strokeWidth={sw * 0.8} />
      <rect x={x + w * 0.1} y={top + h * 0.2} width={w * 0.2} height={h * 0.2} fill={P.window} stroke={ink} strokeWidth={sw * 0.8} />
    </g>
  );
};

/** camX: camera offset in px (drives parallax). Draw inside an <svg> of size width x height. */
export const Village: React.FC<{ width: number; height: number; ground: number; camX?: number }> = ({ width: W, height: H, ground, camX = 0 }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const rows = (depth: number, n: number, base: number, size: number, seed: number) =>
    Array.from({ length: n }, (_, i) => {
      const k = Math.sin(i * 12.9898 + seed) * 43758.5453;
      const r = k - Math.floor(k);
      const w = size * (0.8 + r * 0.5);
      const x = (i / n) * (W + size * 2) - size - camX * depth;
      return <House key={`${seed}-${i}`} x={x} base={base} w={w} h={w * (0.75 + r * 0.2)} wall={r > 0.5 ? P.wallA : P.wallB} roof={r > 0.4 ? P.roofA : P.roofB} stone={r < 0.35} />;
    });
  return (
    <g>
      <defs>
        <linearGradient id="vSky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={P.skyTop} />
          <stop offset="1" stopColor={P.skyLow} />
        </linearGradient>
        <pattern id="stoneTex" width={28 * u} height={16 * u} patternUnits="userSpaceOnUse">
          <rect width={28 * u} height={16 * u} fill={P.stone} />
          <path d={`M0,${8 * u}H${28 * u}M${14 * u},0V${8 * u}M${4 * u},${8 * u}V${16 * u}`} stroke="#7d7880" strokeWidth={1.5 * u} />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#vSky)" />
      <circle cx={W * 0.78 - camX * 0.05} cy={H * 0.22} r={70 * u} fill={P.sun} opacity={0.9} />
      {/* far hills */}
      <path d={`M${-50 - camX * 0.15},${ground - 120 * u} L${W * 0.2 - camX * 0.15},${ground - 380 * u} L${W * 0.45 - camX * 0.15},${ground - 220 * u} L${W * 0.7 - camX * 0.15},${ground - 420 * u} L${W + 200 - camX * 0.15},${ground - 160 * u} V${H} H-50Z`} fill={P.farHill} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* near hill */}
      <path d={`M-50,${ground - 60 * u} Q${W * 0.3 - camX * 0.3},${ground - 260 * u} ${W * 0.6 - camX * 0.3},${ground - 110 * u} T${W + 100},${ground - 140 * u} V${H} H-50Z`} fill={P.nearHill} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {rows(0.45, 9, ground - 90 * u, 110 * u, 1)}
      {rows(0.7, 6, ground - 8 * u, 200 * u, 7)}
      {/* road */}
      <rect x={-10} y={ground - 6 * u} width={W + 20} height={H - ground + 10} fill={P.road} stroke={ink} strokeWidth={sw} />
      <rect x={-10} y={ground - 6 * u} width={W + 20} height={10 * u} fill={P.roadEdge} />
      {/* foreground fence (moves faster than the camera) */}
      {Array.from({ length: Math.ceil((W + 340 * u) / (170 * u)) }, (_, i) => {
        const span = Math.ceil((W + 340 * u) / (170 * u)) * 170 * u;
        const x = ((((i * 170 * u - camX * 1.25) % span) + span) % span) - 170 * u;
        return <rect key={i} x={x} y={ground + 150 * u} width={22 * u} height={200 * u} fill={P.fence} stroke={ink} strokeWidth={sw} />;
      })}
      <rect x={-10} y={ground + 175 * u} width={W + 20} height={22 * u} fill={P.fence} stroke={ink} strokeWidth={sw} />
    </g>
  );
};

/** PLACEHOLDER set: dark stone hall with torches. Returns torch positions for glows. */
export const hallTorches = (W: number, H: number): [number, number][] => [[W * 0.18, H * 0.32], [W * 0.5, H * 0.32], [W * 0.82, H * 0.32]];

export const TorchHall: React.FC<{ width: number; height: number; ground: number; frame: number }> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  return (
    <g>
      <rect width={W} height={H} fill="#262838" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={(i * W) / 8} y1={0} x2={(i * W) / 8} y2={ground} stroke="#1d1f2c" strokeWidth={6 * u} />)}
      <rect x={0} y={ground} width={W} height={H - ground} fill="#1b1c27" />
      <line x1={0} y1={ground} x2={W} y2={ground} stroke="#14141d" strokeWidth={8 * u} />
      {hallTorches(W, H).map(([x, y], i) => {
        const fl = 1 + 0.12 * Math.sin(frame / 3 + i * 2) + 0.06 * Math.sin(frame / 1.7 + i);
        return (
          <g key={i}>
            <rect x={x - 8 * u} y={y + 20 * u} width={16 * u} height={60 * u} fill="#4a3a2e" stroke={C.ink} strokeWidth={3 * u} />
            <path d={`M${x},${y - 40 * u * fl} Q${x + 18 * u},${y} ${x},${y + 22 * u} Q${x - 18 * u},${y} ${x},${y - 40 * u * fl}Z`} fill="#ffb347" />
            <path d={`M${x},${y - 18 * u * fl} Q${x + 8 * u},${y + 6 * u} ${x},${y + 18 * u} Q${x - 8 * u},${y + 6 * u} ${x},${y - 18 * u * fl}Z`} fill="#fff1c4" />
          </g>
        );
      })}
    </g>
  );
};
