import React from "react";
import { Glow } from "../kit/Atmos";
import { C } from "../kit/style";
import { Village } from "./Village";

type SetProps = { width: number; height: number; ground: number; frame: number; camX?: number };

/** The city square on the day of the funeral: the village at dusk with black ribbons strung across it. */
export const Square: React.FC<SetProps> = ({ width: W, height: H, ground, frame, camX = 0 }) => {
  const u = Math.min(W, H) / 1080;
  return (
    <g>
      <Village width={W} height={H} ground={ground} camX={camX} />
      <rect width={W} height={H} fill="#2b2350" opacity={0.34} />
      {[0.2, 0.32].map((y, r) => (
        <g key={y}>
          <path d={Array.from({ length: 6 }, (_, i) => `M${(i - 0.5) * W * 0.22 - camX * 0.6},${ground * y} q${W * 0.11},${90 * u} ${W * 0.22},0`).join(" ")} fill="none" stroke="#17131f" strokeWidth={9 * u} />
          {Array.from({ length: 12 }, (_, i) => {
            const k = i % 2, x = (Math.floor(i / 2) - 0.5) * W * 0.22 + (0.3 + k * 0.4) * W * 0.22 - camX * 0.6, y0 = ground * y + 38 * u, sw = Math.sin(frame / 16 + i + r) * 12 * u;
            return <path key={i} d={`M${x - 16 * u},${y0} h${32 * u} l${sw},${92 * u} l${-16 * u},${-22 * u} l${-16 * u},${22 * u}Z`} fill="#17131f" />;
          })}
        </g>
      ))}
    </g>
  );
};

/** The long marble hall where Milo works: columns, red banners, polished floor. camX scrolls it. */
export const TrophyHall: React.FC<SetProps> = ({ width: W, height: H, ground, camX = 0 }) => {
  const u = Math.min(W, H) / 1080, gap = 560 * u, n = Math.ceil(W / gap) + 3;
  const at = (i: number, off = 0) => (((i * gap + off - camX) % (n * gap)) + n * gap) % (n * gap) - gap;
  return (
    <g stroke={C.ink} strokeWidth={5 * u} strokeLinejoin="round">
      <defs><linearGradient id="thWall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b7a58f" /><stop offset="1" stopColor="#e2d6c0" /></linearGradient><linearGradient id="thFloor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d4dee5" /><stop offset="1" stopColor="#9fb0bd" /></linearGradient></defs>
      <rect width={W} height={ground} fill="url(#thWall)" stroke="none" />
      <rect y={ground - 150 * u} width={W} height={150 * u} fill="#a58a6c" />
      <rect y={36 * u} width={W} height={34 * u} fill="#cdbb9e" />
      {Array.from({ length: n }, (_, i) => {
        const x = at(i, 300 * u);
        return (
          <g key={`b${i}`}>
            <path d={`M${x},${110 * u} h${150 * u} v${330 * u} l${-75 * u},${62 * u} l${-75 * u},${-62 * u}Z`} fill={i % 2 ? "#7c1f33" : "#4d3a78"} />
            <path transform={`translate(${x + 75 * u},${260 * u}) scale(${u * 1.7})`} d="M0,-34 l10,22 24,3 -18,17 5,24 -21,-12 -21,12 5,-24 -18,-17 24,-3Z" fill="#e2b84a" strokeWidth={4} />
          </g>
        );
      })}
      {Array.from({ length: n }, (_, i) => {
        const x = at(i);
        return <g key={i}><rect x={x} y={-10} width={116 * u} height={ground + 10 * u} fill="#f1e8d8" /><path d={`M${x + 36 * u},0 V${ground - 50 * u} M${x + 78 * u},0 V${ground - 50 * u}`} stroke="#cbbda4" /><rect x={x - 22 * u} y={ground - 54 * u} width={160 * u} height={54 * u} fill="#e2d5bf" /><rect x={x - 22 * u} y={66 * u} width={160 * u} height={46 * u} fill="#e2d5bf" /></g>;
      })}
      <rect y={ground} width={W} height={H - ground} fill="url(#thFloor)" />
      {Array.from({ length: n * 2 }, (_, i) => { const x = at(i / 2); return <path key={`f${i}`} d={`M${x + 130 * u},${ground} L${x + (x - W / 2) * 0.5},${H}`} stroke="#8fa1af" strokeWidth={4 * u} />; })}
      {Array.from({ length: n }, (_, i) => <path key={`s${i}`} d={`M${at(i, 90 * u)},${ground + (30 + (i % 3) * 38) * u} h${190 * u}`} stroke="#fff" strokeWidth={9 * u} strokeLinecap="round" opacity={0.85} />)}
    </g>
  );
};

/** Kane's dining room at night: tall windows, red walls, candle light. */
export const Dining: React.FC<SetProps> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  return (
    <g stroke={C.ink} strokeWidth={5 * u}>
      <defs><linearGradient id="dinW" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2a1626" /><stop offset="1" stopColor="#6a2b3d" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dinW)" stroke="none" />
      {[0.08, 0.31, 0.56, 0.79].map((x) => <g key={x}><rect x={W * x} y={ground * 0.1} width={W * 0.13} height={ground * 0.58} rx={W * 0.06} fill="#1c1a3a" /><path d={`M${W * (x + 0.065)},${ground * 0.1} V${ground * 0.68} M${W * x},${ground * 0.4} h${W * 0.13}`} stroke="#4b3a4e" /></g>)}
      <circle cx={W * 0.63} cy={ground * 0.25} r={26 * u} fill="#f4efd2" stroke="none" />
      <Glow id="dinG" x={W * 0.52} y={ground * 0.7} r={W * 0.5} color="#ffbe62" strength={0.5 + 0.05 * Math.sin(frame / 4)} />
      <rect y={ground} width={W} height={H - ground} fill="#3a1c2b" />
    </g>
  );
};
