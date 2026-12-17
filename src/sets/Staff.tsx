import React from "react";
import { Glow } from "../kit/Atmos";
import { C } from "../kit/style";

type SetProps = { width: number; height: number; ground: number; frame: number };

/** Flicker pattern for broken tube lights: mostly on, with short dropouts. */
const flicker = (frame: number, seed: number) => {
  const t = (frame + seed * 37) % 97;
  return t > 88 || (t > 60 && t < 63) ? 0.25 : 1;
};

/**
 * PLACEHOLDER set: the dungeon's hidden "back end". A service corridor with concrete walls,
 * teal-glowing pipes, buzzing tube lights and a plain grey STAFF ONLY door.
 */
export const BackEnd: React.FC<SetProps & { door?: boolean }> = ({ width: W, height: H, ground, frame, door = true }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const pulse = 0.35 + 0.15 * Math.sin(frame / 12);
  const panels = Math.ceil(W / (220 * u)) + 1;
  const doorX = W * 0.68;
  const doorW = 190 * u;
  const doorH = 380 * u;
  return (
    <g>
      <defs>
        <linearGradient id="beWall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#262c2e" />
          <stop offset="1" stopColor="#3b4446" />
        </linearGradient>
      </defs>
      <rect width={W} height={ground} fill="url(#beWall)" />
      {Array.from({ length: panels }, (_, i) => (
        <line key={i} x1={i * 220 * u} y1={0} x2={i * 220 * u} y2={ground} stroke="#20262a" strokeWidth={6 * u} />
      ))}
      {/* pipes */}
      {[0.18, 0.26].map((py, i) => (
        <g key={i}>
          <rect x={0} y={ground * py} width={W} height={34 * u} fill="#4a5557" stroke={ink} strokeWidth={sw} />
          {Array.from({ length: panels }, (_, k) => (
            <rect key={k} x={k * 220 * u + 90 * u} y={ground * py - 6 * u} width={22 * u} height={46 * u} fill="#5c6a6c" stroke={ink} strokeWidth={sw} />
          ))}
          <rect x={0} y={ground * py + 13 * u} width={W} height={8 * u} fill="#5fe3d0" opacity={0.55 + pulse * 0.6} />
        </g>
      ))}
      <Glow id="pipeGlow" x={W * 0.5} y={ground * 0.23} r={W * 0.6} color="#3fd8c2" strength={pulse * 0.5} />
      {/* tube lights */}
      {[0.2, 0.5, 0.82].map((lx, i) => {
        const on = flicker(frame, i);
        return (
          <g key={i}>
            <rect x={W * lx - 110 * u} y={30 * u} width={220 * u} height={18 * u} rx={9 * u} fill={on > 0.5 ? "#e9fff4" : "#7d8a86"} stroke={ink} strokeWidth={sw} />
            <Glow id={`tube${i}`} x={W * lx} y={60 * u} r={420 * u} color="#c8ffe6" strength={0.32 * on} />
          </g>
        );
      })}
      {/* wall sign */}
      <g>
        <rect x={W * 0.08} y={ground - 360 * u} width={300 * u} height={110 * u} fill="#d9d4c2" stroke={ink} strokeWidth={sw} />
        <text x={W * 0.08 + 150 * u} y={ground - 318 * u} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={30 * u} fill="#2a2a2a">KEEPERS HAVE</text>
        <text x={W * 0.08 + 150 * u} y={ground - 278 * u} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={30 * u} fill="#2a2a2a">RIGHT OF WAY</text>
      </g>
      {/* the door */}
      {door ? (
        <g>
          <Glow id="doorGlow" x={doorX + doorW / 2} y={ground - doorH / 2} r={doorH} color="#5fe3d0" strength={0.25 + pulse * 0.3} />
          <rect x={doorX} y={ground - doorH} width={doorW} height={doorH} fill="#7d8789" stroke={ink} strokeWidth={sw * 1.5} />
          <rect x={doorX + 12 * u} y={ground - doorH + 40 * u} width={doorW - 24 * u} height={54 * u} fill="#f2f0e6" stroke={ink} strokeWidth={sw} />
          <text x={doorX + doorW / 2} y={ground - doorH + 78 * u} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={23 * u} fill="#1b1b2f">STAFF ONLY</text>
          <circle cx={doorX + doorW - 30 * u} cy={ground - doorH / 2} r={12 * u} fill="#c9b27a" stroke={ink} strokeWidth={sw} />
        </g>
      ) : null}
      {/* floor */}
      <rect x={0} y={ground} width={W} height={H - ground} fill="#2a3032" />
      <line x1={0} y1={ground} x2={W} y2={ground} stroke={ink} strokeWidth={sw * 1.5} />
      <rect x={W * 0.3} y={ground + 30 * u} width={W * 0.4} height={14 * u} fill="#e0c341" opacity={0.6} />
    </g>
  );
};

/** PLACEHOLDER set: the Sleeper ward. Rows of beds, heart monitors, one window of night light. */
export const Ward: React.FC<SetProps> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  const ink = C.ink;
  const sw = 4 * u;
  const beds = [0.12, 0.38, 0.88];
  return (
    <g>
      <defs>
        <linearGradient id="wardWall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a3552" />
          <stop offset="1" stopColor="#5b5478" />
        </linearGradient>
      </defs>
      <rect width={W} height={ground} fill="url(#wardWall)" />
      <rect x={W * 0.55} y={ground - 560 * u} width={240 * u} height={300 * u} fill="#1f2a4a" stroke={ink} strokeWidth={sw * 1.5} />
      <Glow id="wardMoon" x={W * 0.55 + 120 * u} y={ground - 420 * u} r={520 * u} color="#b9c6ff" strength={0.3} />
      {beds.map((bx, i) => {
        const x = W * bx;
        const beat = (frame + i * 11) % 40;
        const spike = beat < 4 ? 30 * u : 0;
        return (
          <g key={i}>
            {/* monitor */}
            <rect x={x + 120 * u} y={ground - 330 * u} width={120 * u} height={80 * u} rx={8 * u} fill="#121826" stroke={ink} strokeWidth={sw} />
            <polyline points={`${x + 130 * u},${ground - 290 * u} ${x + 165 * u},${ground - 290 * u} ${x + 175 * u},${ground - 290 * u - spike} ${x + 185 * u},${ground - 280 * u} ${x + 230 * u},${ground - 290 * u}`} fill="none" stroke="#6dff9e" strokeWidth={4 * u} />
            {/* bed */}
            <rect x={x - 40 * u} y={ground - 150 * u} width={300 * u} height={40 * u} rx={10 * u} fill="#e9e6f2" stroke={ink} strokeWidth={sw} />
            <ellipse cx={x} cy={ground - 160 * u} rx={46 * u} ry={26 * u} fill="#ffffff" stroke={ink} strokeWidth={sw} />
            <ellipse cx={x + 140 * u} cy={ground - 160 * u} rx={110 * u} ry={26 * u} fill="#b7aed6" stroke={ink} strokeWidth={sw} />
            <rect x={x - 30 * u} y={ground - 110 * u} width={14 * u} height={110 * u} fill="#9a95ad" stroke={ink} strokeWidth={sw} />
            <rect x={x + 236 * u} y={ground - 110 * u} width={14 * u} height={110 * u} fill="#9a95ad" stroke={ink} strokeWidth={sw} />
          </g>
        );
      })}
      <rect x={0} y={ground} width={W} height={H - ground} fill="#2e2a40" />
      <line x1={0} y1={ground} x2={W} y2={ground} stroke={ink} strokeWidth={sw * 1.5} />
    </g>
  );
};
