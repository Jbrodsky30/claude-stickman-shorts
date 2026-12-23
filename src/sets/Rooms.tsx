import React from "react";
import { Glow } from "../kit/Atmos";
import { C } from "../kit/style";

/** PLACEHOLDER set: small family home at night. Warm planks, window, table, hanging lamp. */
export const Home: React.FC<{ width: number; height: number; ground: number; frame: number; table?: boolean }> = ({ width: W, height: H, ground, frame, table = true }) => {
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
      {table ? <>
        <rect x={W * 0.38} y={ground - 150 * u} width={W * 0.24} height={22 * u} fill="#8a6447" stroke={ink} strokeWidth={sw} />
        <rect x={W * 0.4} y={ground - 128 * u} width={18 * u} height={128 * u} fill="#6e4e38" stroke={ink} strokeWidth={sw} />
        <rect x={W * 0.6 - 18 * u} y={ground - 128 * u} width={18 * u} height={128 * u} fill="#6e4e38" stroke={ink} strokeWidth={sw} />
        <ellipse cx={W * 0.5} cy={ground - 160 * u} rx={40 * u} ry={12 * u} fill="#d8cdb4" stroke={ink} strokeWidth={sw} />
      </> : null}
      {/* hanging lamp */}
      <line x1={lampX} y1={0} x2={lampX} y2={ground - 560 * u} stroke={ink} strokeWidth={sw} />
      <path d={`M${lampX - 50 * u},${ground - 520 * u} L${lampX + 50 * u},${ground - 520 * u} L${lampX + 28 * u},${ground - 562 * u} L${lampX - 28 * u},${ground - 562 * u}Z`} fill="#c9a24a" stroke={ink} strokeWidth={sw} />
      <circle cx={lampX} cy={ground - 512 * u} r={12 * u} fill="#fff1c4" />
      <Glow id="homeLamp" x={lampX} y={ground - 500 * u} r={520 * u * flick} color="#ffc56b" strength={0.4} />
    </g>
  );
};

/** Jagged skyline path between two heights. */
const ridge = (W: number, base: number, lo: number, hi: number, n: number, seed: number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const r = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    return `L${(i / n) * W},${base - (lo + (hi - lo) * r)}`;
  }).join(" ");

/**
 * PLACEHOLDER set: dungeon cave in depth layers: far haze, ruined pillars, mid rocks, hanging chains and
 * lanterns, a slab floor. Violet crystals and warm lamps (teal is saved for Nibs and the back end).
 */
export const Cave: React.FC<{ width: number; height: number; ground: number; frame: number }> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const n = Math.ceil(W / (120 * u)) + 1;
  const crystals: [number, number, number][] = [[0.07, 1.5, 0], [0.33, 0.7, 1], [0.7, 0.9, 2], [0.94, 1.7, 3]];
  const pillars = [0.2, 0.46, 0.62, 0.86];
  const lamps: [number, number][] = [[0.14, 0.42], [0.54, 0.3], [0.8, 0.46]];
  return (
    <g>
      <defs>
        <linearGradient id="caveBg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1c1830" />
          <stop offset="0.55" stopColor="#4a3a63" />
          <stop offset="0.8" stopColor="#7a5578" />
        </linearGradient>
        <linearGradient id="caveBeam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe2c0" stopOpacity={0.34} />
          <stop offset="1" stopColor="#ffe2c0" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="caveFloor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3d3450" />
          <stop offset="1" stopColor="#1f1a2c" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#caveBg)" />
      {/* far ridge and ruined pillars */}
      <path d={`M0,${ground} ${ridge(W, ground, 240 * u, 420 * u, 7, 1)} L${W},${ground}Z`} fill="#5c4568" opacity={0.75} />
      {pillars.map((px, i) => {
        const w = (58 + (i % 2) * 22) * u;
        const broken = i % 2 === 1;
        const top = broken ? ground - (300 + i * 40) * u : 0;
        return (
          <g key={i} opacity={0.95}>
            <path d={broken ? `M${W * px - w},${ground} V${top + 40 * u} L${W * px - w * 0.3},${top} L${W * px + w * 0.2},${top + 52 * u} L${W * px + w},${top + 20 * u} V${ground}Z` : `M${W * px - w},${ground} V0 H${W * px + w} V${ground}Z`} fill="#41345a" stroke="#2a2240" strokeWidth={sw} strokeLinejoin="round" />
            <path d={`M${W * px - w * 0.45},${ground} V${top + 60 * u}`} stroke="#5b4a78" strokeWidth={8 * u} />
            <rect x={W * px - w * 1.25} y={ground - 60 * u} width={w * 2.5} height={60 * u} fill="#372c4d" stroke="#2a2240" strokeWidth={sw} />
          </g>
        );
      })}
      {/* light shafts */}
      {[0.3, 0.58].map((bx, i) => <path key={i} d={`M${W * bx},0 H${W * bx + 130 * u} L${W * bx + 360 * u},${ground} H${W * bx + 40 * u}Z`} fill="url(#caveBeam)" opacity={0.8 + 0.2 * Math.sin(frame / 40 + i * 2)} />)}
      {/* mid rocks */}
      <path d={`M0,${ground} ${ridge(W, ground, 40 * u, 200 * u, 9, 4)} L${W},${ground}Z`} fill="#33294a" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* hanging lamps on chains */}
      {lamps.map(([lx, ly], i) => {
        const sway = Math.sin(frame / 38 + i * 2) * 8 * u;
        const y = ground * ly;
        return (
          <g key={i}>
            <line x1={W * lx} y1={0} x2={W * lx + sway} y2={y} stroke={ink} strokeWidth={6 * u} strokeDasharray={`${12 * u} ${5 * u}`} />
            <Glow id={`lamp${i}`} x={W * lx + sway} y={y + 30 * u} r={270 * u * (1 + 0.04 * Math.sin(frame / 4 + i))} color="#ffab52" strength={0.6} />
            <rect x={W * lx + sway - 20 * u} y={y + 6 * u} width={40 * u} height={48 * u} rx={7 * u} fill="#ffdc94" stroke={ink} strokeWidth={sw} />
            <path d={`M${W * lx + sway - 28 * u},${y + 8 * u} h${56 * u} l${-16 * u},${-18 * u} h${-24 * u}Z`} fill="#4a3d33" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          </g>
        );
      })}
      {/* ceiling: two rows of stalactites */}
      <path d={`M0,0 H${W} V${90 * u} ${Array.from({ length: n }, (_, i) => `L${W - (i + 0.5) * 120 * u},${(120 + ((i * 53) % 110)) * u} L${W - (i + 1) * 120 * u},${90 * u}`).join(" ")} L0,0Z`} fill="#2b2340" />
      <path d={`M0,0 H${W} V${46 * u} ${Array.from({ length: n }, (_, i) => `L${W - (i + 0.3) * 120 * u},${(80 + ((i * 37) % 90)) * u} L${W - (i + 1) * 120 * u},${46 * u}`).join(" ")} L0,0Z`} fill="#17132a" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* floor slabs */}
      <rect x={0} y={ground} width={W} height={H - ground} fill="url(#caveFloor)" />
      <path d={Array.from({ length: 13 }, (_, i) => `M${(i / 12) * W},${ground} L${((i / 12 - 0.5) * 2.1 + 0.5) * W},${H}`).join(" ")} stroke="#1a1526" strokeWidth={sw} />
      <path d={`M0,${ground + 60 * u} H${W} M0,${ground + 150 * u} H${W}`} stroke="#1a1526" strokeWidth={sw} />
      <line x1={0} y1={ground} x2={W} y2={ground} stroke={ink} strokeWidth={sw * 1.5} />
      <line x1={0} y1={ground + 5 * u} x2={W} y2={ground + 5 * u} stroke="#7d6390" strokeWidth={sw} opacity={0.6} />
      {crystals.map(([px, sz, i]) => {
        const cx = W * px;
        const h = 120 * u * sz;
        const pulse = 0.4 + 0.12 * Math.sin(frame / 10 + i * 1.7);
        return (
          <g key={i}>
            <Glow id={`cr${i}`} x={cx} y={ground - h * 0.5} r={h * 2} color="#c77bff" strength={pulse} />
            <path d={`M${cx - h * 0.25},${ground} L${cx - h * 0.1},${ground - h} L${cx + h * 0.12},${ground - h * 0.75} L${cx + h * 0.25},${ground}Z`} fill="#c493f2" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            <path d={`M${cx - h * 0.1},${ground - h} L${cx},${ground}`} stroke="#ecd6ff" strokeWidth={sw} />
            <path d={`M${cx + h * 0.1},${ground} L${cx + h * 0.32},${ground - h * 0.6} L${cx + h * 0.45},${ground}Z`} fill="#9a68d4" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          </g>
        );
      })}
      <Motes W={W} ground={ground} u={u} frame={frame} color="#ffdcb0" />
    </g>
  );
};

/** Slow floating dust. */
export const Motes: React.FC<{ W: number; ground: number; u: number; frame: number; color: string; n?: number }> = ({ W, ground, u, frame, color, n = 26 }) => (
  <g fill={color}>
    {Array.from({ length: n }, (_, i) => {
      const r = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
      const q = Math.abs(Math.sin(i * 37.1) * 24634.6) % 1;
      const y = (((q * ground - frame * (0.4 + r) * u) % ground) + ground) % ground;
      return <circle key={i} cx={r * W + Math.sin(frame / 40 + i) * 22 * u} cy={y} r={(2 + q * 3) * u} opacity={0.25 + 0.35 * Math.abs(Math.sin(frame / 30 + i))} />;
    })}
  </g>
);

/** PLACEHOLDER set: the bottom of the boss pit. Narrow shaft, light far above, old raid gear in the rubble. */
export const PitFloor: React.FC<{ width: number; height: number; ground: number; frame: number }> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const wall = (side: 0 | 1) => {
    const pts = Array.from({ length: 8 }, (_, i) => {
      const r = Math.abs(Math.sin(i * 7.7 + side * 3) * 4375.8) % 1;
      const d = W * (0.13 + 0.05 * r + (i / 7) * -0.05);
      return `L${side ? W - d : d},${(i / 7) * ground}`;
    });
    return `M${side ? W : 0},0 ${pts.join(" ")} L${side ? W : 0},${ground}Z`;
  };
  return (
    <g>
      <defs>
        <linearGradient id="pitBg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6b4c66" />
          <stop offset="0.35" stopColor="#33283f" />
          <stop offset="0.8" stopColor="#1d1a29" />
        </linearGradient>
        <linearGradient id="pitBeam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffd9b0" stopOpacity={0.6} />
          <stop offset="1" stopColor="#ffd9b0" stopOpacity={0.04} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#pitBg)" />
      {/* stone courses of the shaft */}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} stroke="#2a2135" strokeWidth={sw} opacity={0.8}>
          <line x1={0} x2={W} y1={(i / 10) * ground} y2={(i / 10) * ground} />
          {Array.from({ length: 9 }, (_, k) => <line key={k} x1={((k + (i % 2) * 0.5) / 8) * W} x2={((k + (i % 2) * 0.5) / 8) * W} y1={(i / 10) * ground} y2={((i + 1) / 10) * ground} />)}
        </g>
      ))}
      <path d={`M${W * 0.4},0 H${W * 0.6} L${W * 0.7},${ground} H${W * 0.26}Z`} fill="url(#pitBeam)" opacity={0.85 + 0.15 * Math.sin(frame / 30)} />
      <path d={wall(0)} fill="#2b2236" stroke={ink} strokeWidth={sw * 1.5} strokeLinejoin="round" />
      <path d={wall(1)} fill="#2b2236" stroke={ink} strokeWidth={sw * 1.5} strokeLinejoin="round" />
      {/* claw marks */}
      {[0, 1, 2].map((i) => <path key={i} d={`M${W * 0.31 + i * 26 * u},${ground - 520 * u} q${-20 * u},${70 * u} ${-52 * u},${150 * u}`} stroke="#17121f" strokeWidth={12 * u} strokeLinecap="round" fill="none" />)}
      <rect x={0} y={ground} width={W} height={H - ground} fill="#221c2d" />
      <line x1={0} y1={ground} x2={W} y2={ground} stroke={ink} strokeWidth={sw * 1.5} />
      {/* rubble and lost raid gear */}
      {[0.04, 0.12, 0.2, 0.86, 0.94].map((bx, i) => <path key={i} d={`M${W * bx - 90 * u},${ground + 14 * u} l${40 * u},${-(50 + i * 9) * u} l${60 * u},${-20 * u} l${50 * u},${40 * u} l${36 * u},${34 * u}Z`} fill={i % 2 ? "#3d3250" : "#4a3d5e"} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />)}
      <path d={`M${W * 0.15},${ground - 30 * u} l${34 * u},${-130 * u} l${14 * u},${4 * u} l${-26 * u},${132 * u}Z`} fill="#8d97a1" stroke={ink} strokeWidth={sw} />
      <circle cx={W * 0.89} cy={ground - 44 * u} r={46 * u} fill="#7a5a4a" stroke={ink} strokeWidth={sw} />
      <circle cx={W * 0.89} cy={ground - 44 * u} r={14 * u} fill="#8d97a1" stroke={ink} strokeWidth={sw} />
      <Motes W={W} ground={ground} u={u} frame={frame} color="#ffd9b0" />
    </g>
  );
};
