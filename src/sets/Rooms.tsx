import React from "react";
import { Glow } from "../kit/Atmos";
import { C } from "../kit/style";

/** PLACEHOLDER set: small family home at night. Warm planks, window, table, hanging lamp. */
export const Home: React.FC<{ width: number; height: number; ground: number; frame: number }> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const lampX = W * 0.5;
  const flick = 1 + 0.03 * Math.sin(frame / 5);
  return (
    <g>
      <rect width={W} height={ground} fill="#7a5a43" />
      {Array.from({ length: Math.ceil(W / (90 * u)) + 1 }, (_, i) => (
        <line key={i} x1={i * 90 * u} y1={0} x2={i * 90 * u} y2={ground} stroke="#654a37" strokeWidth={5 * u} />
      ))}
      <rect x={0} y={ground - 40 * u} width={W} height={40 * u} fill="#5e4332" stroke={ink} strokeWidth={sw} />
      <rect x={0} y={ground} width={W} height={H - ground} fill="#4a3428" />
      {/* window with night sky */}
      <g>
        <rect x={W * 0.12} y={ground - 420 * u} width={260 * u} height={220 * u} fill="#2b3a5c" stroke={ink} strokeWidth={sw * 1.5} />
        <circle cx={W * 0.12 + 190 * u} cy={ground - 360 * u} r={26 * u} fill="#f3ecd0" />
        <line x1={W * 0.12 + 130 * u} y1={ground - 420 * u} x2={W * 0.12 + 130 * u} y2={ground - 200 * u} stroke={ink} strokeWidth={sw * 1.5} />
        <line x1={W * 0.12} y1={ground - 310 * u} x2={W * 0.12 + 260 * u} y2={ground - 310 * u} stroke={ink} strokeWidth={sw * 1.5} />
      </g>
      {/* shelf with jars */}
      <rect x={W * 0.7} y={ground - 380 * u} width={260 * u} height={18 * u} fill="#5a3f2f" stroke={ink} strokeWidth={sw} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={W * 0.7 + (30 + i * 80) * u} y={ground - 440 * u} width={44 * u} height={60 * u} rx={8 * u} fill={["#b9795a", "#7f9a8a", "#c9b27a"][i]} stroke={ink} strokeWidth={sw} />
      ))}
      {/* table */}
      <rect x={W * 0.38} y={ground - 150 * u} width={W * 0.24} height={22 * u} fill="#8a6447" stroke={ink} strokeWidth={sw} />
      <rect x={W * 0.4} y={ground - 128 * u} width={18 * u} height={128 * u} fill="#6e4e38" stroke={ink} strokeWidth={sw} />
      <rect x={W * 0.6 - 18 * u} y={ground - 128 * u} width={18 * u} height={128 * u} fill="#6e4e38" stroke={ink} strokeWidth={sw} />
      <ellipse cx={W * 0.5} cy={ground - 160 * u} rx={40 * u} ry={12 * u} fill="#d8cdb4" stroke={ink} strokeWidth={sw} />
      {/* hanging lamp */}
      <line x1={lampX} y1={0} x2={lampX} y2={ground - 560 * u} stroke={ink} strokeWidth={sw} />
      <path d={`M${lampX - 50 * u},${ground - 520 * u} L${lampX + 50 * u},${ground - 520 * u} L${lampX + 28 * u},${ground - 562 * u} L${lampX - 28 * u},${ground - 562 * u}Z`} fill="#c9a24a" stroke={ink} strokeWidth={sw} />
      <circle cx={lampX} cy={ground - 512 * u} r={12 * u} fill="#fff1c4" />
      <Glow id="homeLamp" x={lampX} y={ground - 500 * u} r={520 * u * flick} color="#ffc56b" strength={0.4} />
    </g>
  );
};

/** PLACEHOLDER set: dungeon cave with glowing crystals. */
export const Cave: React.FC<{ width: number; height: number; ground: number; frame: number }> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const n = Math.ceil(W / (140 * u)) + 1;
  const crystals: [number, number, number][] = [[0.12, 1, 0], [0.3, 0.7, 1], [0.78, 1.2, 2], [0.92, 0.8, 3]];
  return (
    <g>
      <defs>
        <linearGradient id="caveBg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#14182a" />
          <stop offset="1" stopColor="#2a2f45" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#caveBg)" />
      {/* back rock shapes */}
      <path d={`M0,${ground} L${W * 0.1},${ground - 260 * u} L${W * 0.22},${ground - 180 * u} L${W * 0.35},${ground - 320 * u} L${W * 0.5},${ground - 200 * u} L${W * 0.66},${ground - 340 * u} L${W * 0.8},${ground - 220 * u} L${W},${ground - 300 * u} L${W},${ground}Z`} fill="#232840" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* ceiling with stalactites */}
      <path d={`M0,0 H${W} V${60 * u} ${Array.from({ length: n }, (_, i) => `L${(i + 0.5) * 140 * u},${(60 + 60 + ((i * 37) % 70)) * u} L${(i + 1) * 140 * u},${60 * u}`).join(" ")} L0,${60 * u}Z`} fill="#1a1e31" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={0} y={ground} width={W} height={H - ground} fill="#1b1f30" />
      <line x1={0} y1={ground} x2={W} y2={ground} stroke={ink} strokeWidth={sw * 1.5} />
      {crystals.map(([px, sz, i]) => {
        const cx = W * px;
        const h = 120 * u * sz;
        const pulse = 0.35 + 0.12 * Math.sin(frame / 10 + i * 1.7);
        return (
          <g key={i}>
            <Glow id={`cr${i}`} x={cx} y={ground - h * 0.5} r={h * 2} color="#5fe3ff" strength={pulse} />
            <path d={`M${cx - h * 0.25},${ground} L${cx - h * 0.1},${ground - h} L${cx + h * 0.12},${ground - h * 0.75} L${cx + h * 0.25},${ground}Z`} fill="#6fdcf2" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            <path d={`M${cx + h * 0.1},${ground} L${cx + h * 0.32},${ground - h * 0.6} L${cx + h * 0.45},${ground}Z`} fill="#4cb6d1" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};
