import React from "react";
import { Glow } from "../kit/Atmos";
import { PropArt } from "../kit/Props";
import { C } from "../kit/style";

/** Things added on top of any set. s = character scale, so they always match the people next to them. */

/** Boss pit: a hole through the floor, open to the bottom of the frame. */
export const Pit: React.FC<{ x: number; w: number; top: number; H: number; s: number; frame: number }> = ({ x, w, top, H, s, frame }) => {
  const l = x - w / 2;
  const r = x + w / 2;
  const d = Math.max(H - top, 200 * s) + 60;
  const j = 26 * s;
  const glow = 0.55 + 0.15 * Math.sin(frame / 9);
  return (
    <g strokeLinejoin="round">
      <defs>
        <linearGradient id="pitHole" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0b0710" />
          <stop offset="0.45" stopColor="#3a0f18" />
          <stop offset="1" stopColor="#b2372c" />
        </linearGradient>
      </defs>
      <path d={`M${l - j * 0.6},${top} L${l + j * 0.3},${top + d * 0.2} L${l - j * 0.2},${top + d * 0.45} L${l + j},${top + d * 0.7} L${l + j * 0.7},${top + d} H${r - j * 0.7} L${r - j},${top + d * 0.7} L${r + j * 0.2},${top + d * 0.42} L${r - j * 0.3},${top + d * 0.2} L${r + j * 0.6},${top}Z`} fill="url(#pitHole)" stroke={C.ink} strokeWidth={9 * s} />
      <Glow id="pitGlow" x={x} y={top + d * 0.5} r={w * 0.85} color="#ff4a3d" strength={glow} />
      {/* broken floor edge */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k < 0 ? l : r},${top}) scale(${k * s},${s})`} stroke={C.ink} strokeWidth={6}>
          <path d="M-20,-10 L70,-14 L92,8 L30,26 L-6,16Z" fill="#6b5a7e" />
          <path d="M70,-14 L130,-8 L136,10 L92,8Z" fill="#4a3d5e" />
        </g>
      ))}
    </g>
  );
};

/** STAFF ONLY door. open 0..1 swings it and lets teal light out. */
export const StaffDoor: React.FC<{ x: number; floor: number; s: number; frame: number; open?: number; bitten?: boolean }> = ({ x, floor, s, frame, open = 0, bitten }) => {
  const w = 330;
  const h = 800;
  const pulse = 0.5 + 0.14 * Math.sin(frame / 10);
  const ow = w * (1 - open * 0.72);
  return (
    <g>
      <Glow id="sdGlow" x={x} y={floor - (h * s) / 2} r={h * s * (0.85 + open * 0.5)} color="#5fe3d0" strength={pulse + open * 0.35} />
      <g transform={`translate(${x},${floor}) scale(${s})`} stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
        <rect x={-w / 2 - 28} y={-h - 28} width={w + 56} height={h + 28} fill="#4a5557" />
        <rect x={-w / 2} y={-h} width={w} height={h} fill={open > 0 ? "#c9fff5" : "#17322f"} />
        <g>
          <path d={`M${-w / 2},${-h} L${-w / 2 + ow},${-h + open * 40} L${-w / 2 + ow},${-open * 26} L${-w / 2},0Z`} fill="#87959a" />
          <g transform={`translate(${-w / 2},0) scale(${ow / w},1)`}>
            <rect x={28} y={-h + 110} width={w - 56} height={96} fill="#f2f0e6" />
            <text x={w / 2} y={-h + 174} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={42} fill={C.ink} stroke="none">STAFF ONLY</text>
            <rect x={34} y={-250} width={w - 68} height={170} fill="none" strokeWidth={6} />
            {bitten ? <path d={`M${w},${-h * 0.46 - 100} q-34,8 -44,34 q-42,2 -40,38 q-36,22 -8,52 q-8,40 40,40 q14,30 52,28Z`} fill="#c9fff5" /> : <>
              <circle cx={w - 44} cy={-h * 0.46} r={20} fill="#c4ccd3" />
              <path d={`M${w - 44},${-h * 0.46 + 30} v26`} strokeWidth={8} />
            </>}
          </g>
        </g>
        <rect x={-w / 2 - 6} y={-h + 2} width={w + 12} height={10} fill="#5fe3d0" stroke="none" opacity={pulse + 0.4} />
      </g>
    </g>
  );
};

/** Red seal: a locked ring of runes that slams over the exit. t = seconds since it appeared. */
export const RedSeal: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  if (t < 0) return null;
  const k = 1 + 1.4 * Math.exp(-t * 9);
  const op = Math.min(1, t * 8);
  return (
    <g opacity={op} transform={`translate(${x},${y}) scale(${k})`}>
      <Glow id="sealGlow" x={0} y={0} r={r * 1.9} color="#ff3b4a" strength={0.65 + 0.12 * Math.sin(t * 5)} />
      <circle r={r} fill="#3a0c16" fillOpacity={0.7} stroke={C.ink} strokeWidth={r * 0.13} />
      <circle r={r} fill="none" stroke="#ff4d5e" strokeWidth={r * 0.07} />
      <g transform={`rotate(${t * 18})`}>
        <circle r={r * 0.82} fill="none" stroke="#ff4d5e" strokeWidth={r * 0.03} strokeDasharray={`${r * 0.16} ${r * 0.1}`} />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-r * 0.05},${-r * 0.74} h${r * 0.1} l${-r * 0.05},${r * 0.12}Z`} transform={`rotate(${i * 45})`} fill="#ffb3a8" />)}
      </g>
      {/* padlock: reads as "locked in" at a glance */}
      <path d={`M${-r * 0.2},${-r * 0.06} v${-r * 0.18} a${r * 0.2},${r * 0.2} 0 0 1 ${r * 0.4},0 v${r * 0.18}`} fill="none" stroke="#ffd0c8" strokeWidth={r * 0.09} />
      <rect x={-r * 0.32} y={-r * 0.08} width={r * 0.64} height={r * 0.46} rx={r * 0.06} fill="#ff4d5e" stroke={C.ink} strokeWidth={r * 0.04} />
      <circle cy={r * 0.1} r={r * 0.07} fill="#3a0c16" />
      <path d={`M0,${r * 0.12} v${r * 0.14}`} stroke="#3a0c16" strokeWidth={r * 0.06} />
    </g>
  );
};

/** Black crust grown over a way out. wiped 0..1 clears a person sized hole with a teal edge. */
export const Grime: React.FC<{ x: number; floor: number; s: number; frame: number; wiped?: number }> = ({ x, floor, s, frame, wiped = 0 }) => {
  const h = 860;
  const holeH = 740;
  return (
    <g transform={`translate(${x},${floor}) scale(${s})`} strokeLinejoin="round">
      <defs>
        <mask id="grimeHole">
          <rect x={-600} y={-1100} width={1200} height={1300} fill="#fff" />
          <path d={`M-150,20 V${-holeH + 120} Q-150,${-holeH} 0,${-holeH} Q150,${-holeH} 150,${-holeH + 120} V20Z`} fill="#000" transform={`translate(0,${-(1 - wiped) * 1100})`} opacity={wiped > 0 ? 1 : 0} />
        </mask>
      </defs>
      {wiped > 0 ? <rect x={-170} y={-holeH} width={340} height={holeH} fill="#c9fff5" /> : null}
      <g mask="url(#grimeHole)">
        <path d={`M-330,10 Q-372,-160 -300,-300 Q-352,-470 -262,-620 Q-268,-800 -96,${-h} Q60,${-h - 60} 190,${-h + 50} Q330,-690 288,-520 Q362,-360 300,-220 Q352,-90 326,10Z`} fill="#17131c" stroke={C.ink} strokeWidth={10} />
        {[[-200, -180, 60], [-120, -420, 84], [130, -300, 70], [40, -640, 92], [190, -560, 48], [-190, -640, 44], [20, -140, 58], [210, -110, 50]].map(([cx, cy, r], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r * (1 + 0.03 * Math.sin(frame / 11 + i))} fill="#2b2333" stroke={C.ink} strokeWidth={6} />
            <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.22} fill="#6a5a7a" />
          </g>
        ))}
      </g>
      {wiped > 0 ? <path d={`M-150,10 V${-holeH + 120} Q-150,${-holeH} 0,${-holeH} Q150,${-holeH} 150,${-holeH + 120} V10`} fill="none" stroke="#5fe3d0" strokeWidth={16} opacity={wiped} /> : null}
    </g>
  );
};

/** The inside of the pit while someone falls: the opening shrinks overhead with the captain looking down, the walls rush up. */
export const Shaft: React.FC<{ x: number; W: number; H: number; u: number; frame: number }> = ({ x, W, H, u, frame }) => {
  const k = 1 / (1 + frame / 26); // the way out gets smaller and smaller
  const cy = H * 0.15;
  const rx = 330 * u * k + 70 * u;
  const ry = rx * 0.42;
  return (
    <g>
      <defs>
        <linearGradient id="shaftBg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3b2f52" />
          <stop offset="0.55" stopColor="#1b1226" />
          <stop offset="1" stopColor="#8c2a26" />
        </linearGradient>
        <clipPath id="shaftHole"><ellipse cx={x} cy={cy} rx={rx} ry={ry} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#shaftBg)" />
      {[-1, 1].map((d) => (
        <path key={d} d={`M${x + d * rx},${cy} L${x + d * W * 0.62},${H} H${x + d * W} V${cy - H * 0.2} H${x + d * rx}Z`} fill="#2a1f3c" stroke={C.ink} strokeWidth={8 * u} />
      ))}
      {/* rocks on both walls and streaks of air, all rushing up */}
      {Array.from({ length: 22 }, (_, i) => {
        const wallSide = i % 2 ? 1 : -1;
        const rock = i < 10;
        const len = (rock ? 70 : 230 + ((i * 53) % 190)) * u;
        const y = H + len - ((frame * (rock ? 62 : 96) * u + i * 397 * u) % (H + 2 * len));
        const px = rock ? x + wallSide * W * (0.4 + ((i * 31) % 10) / 100) : W * (((i * 0.171) % 0.9) + 0.05);
        return rock
          ? <path key={i} d={`M${px - 60 * u},${y} l${40 * u},${-50 * u} l${70 * u},${14 * u} l${20 * u},${54 * u} l${-70 * u},${34 * u}Z`} fill="#4a3d5e" stroke={C.ink} strokeWidth={6 * u} strokeLinejoin="round" />
          : <path key={i} d={`M${px},${y} v${len}`} stroke="#e9dcff" strokeWidth={(5 + (i % 3) * 3) * u} strokeLinecap="round" opacity={0.34} />;
      })}
      <Glow id="shaftLight" x={x} y={cy} r={rx * 1.9} color="#cdb4ff" strength={0.7} />
      <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="#cdb4ff" stroke={C.ink} strokeWidth={9 * u} />
      <g clipPath="url(#shaftHole)">
        <g transform={`translate(${x},${cy + ry}) scale(${(ry / 150)})`} fill="#1a1322">
          <path d="M-120,10 Q-110,-96 -34,-104 H34 Q110,-96 120,10Z" />
          <circle cy={-150} r={62} />
          <path d="M-66,-150 L-96,-206 L-30,-214 L40,-216 L66,-150Z" />
        </g>
      </g>
      <Glow id="shaftDanger" x={x} y={H} r={W * 0.8} color="#ff4a3d" strength={0.55} />
    </g>
  );
};

/**
 * STAFF ONLY door that bites. The door splits across the middle into two rows of teeth, the boss's claw reaches in,
 * and at t = 0 the halves snap shut, hang on, then tear the claw off and chew.
 */
export const BiteDoor: React.FC<{ x: number; floor: number; s: number; frame: number; t: number }> = ({ x, floor, s, frame, t }) => {
  const ramp = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const w = 330, h = 800, split = -430;
  const bitten = t >= 13;
  const held = t >= 0 && t < 13;
  const tremble = held ? Math.sin(frame * 1.9) * 16 : 0;
  const chew = bitten ? 26 * Math.abs(Math.sin((t - 13) / 4)) * Math.max(0, 1 - (t - 13) / 45) : 0;
  const gap = t < 0 ? 215 * ramp(-14, -5) : t < 13 ? 215 * Math.max(0.16, 1 - t / 2) : chew;
  const reach = 1 - ramp(-9, -1);
  const back = ramp(13, 24);
  const pulse = 0.55 + 0.12 * Math.sin(frame / 10);
  const n = 5, tw = (w + 20) / n;
  const teeth = (up: 1 | -1) => t < -14 ? null : Array.from({ length: n }, (_, i) => {
    const a = -w / 2 - 10 + i * tw;
    return <path key={i} d={`M${a + 3},0 H${a + tw - 3} L${a + tw - 14},${up * 66} Q${a + tw / 2},${up * 88} ${a + 14},${up * 66}Z`} fill="#fbf7ea" strokeWidth={7} />;
  });
  return (
    <g>
      <Glow id="bdGlow" x={x} y={floor - (h * s) / 2} r={h * s} color="#5fe3d0" strength={pulse} />
      <g transform={`translate(${x + tremble * 0.4 * s},${floor}) scale(${s})`} stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
        <defs>
          <clipPath id="clawStump"><path d="M-128,-300 L-96,-60 L-136,-24 L-92,14 L-134,52 L-100,300 H900 V-300Z" /></clipPath>
          <clipPath id="doorHole"><rect x={-w / 2 - 14} y={-h} width={w + 28} height={h} /></clipPath>
        </defs>
        <rect x={-w / 2 - 28} y={-h - 28} width={w + 56} height={h + 28} fill="#4a5557" />
        {/* the throat */}
        <rect x={-w / 2} y={-h} width={w} height={h} fill="#7a1626" />
        <path d={`M-110,${split + 190} Q0,${split + 60} 110,${split + 190} V0 H-110Z`} fill="#d8596a" clipPath="url(#doorHole)" />
        <g transform={`translate(${285 + reach * 620 + back * 900 + tremble},${split}) scale(1.2)`}>
          <path d="M300,-86 H1400 V96 H300Z" fill="#5d5868" />
          <g clipPath={bitten ? "url(#clawStump)" : undefined}><PropArt kind="claw" frame={frame} /></g>
        </g>
        <g clipPath="url(#doorHole)">
          <g transform={`translate(0,${split - gap})`}>
            {teeth(1)}
            <rect x={-w / 2 - 10} y={-h} width={w + 20} height={h} fill="#87959a" />
            <rect x={-w / 2 + 28} y={-h - split + 110} width={w - 56} height={96} fill="#f2f0e6" />
            <text y={-h - split + 174} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={42} fill={C.ink} stroke="none">STAFF ONLY</text>
          </g>
          <g transform={`translate(0,${split + gap})`}>
            {teeth(-1)}
            <rect x={-w / 2 - 10} y={0} width={w + 20} height={h} fill="#87959a" />
            <circle cx={w / 2 - 44} cy={62} r={20} fill="#c4ccd3" />
            <rect x={-w / 2 + 34} y={-split - 250} width={w - 68} height={170} fill="none" strokeWidth={6} />
          </g>
        </g>
        {t >= 13 && t < 24 ? (
          <g transform={`translate(${w / 2 + 30},${split})`} strokeWidth={8}>
            {Array.from({ length: 9 }, (_, i) => {
              const a = (i / 9) * Math.PI * 2 + 0.2;
              const d = 70 + (t - 13) * 24;
              return <path key={i} d="M-26,-9 L44,0 L-26,9Z" transform={`translate(${Math.cos(a) * d},${Math.sin(a) * d}) rotate(${(a * 180) / Math.PI})`} fill={i % 2 ? "#fff3b0" : "#eee7d6"} />;
            })}
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Way out of the dungeon: a stone arch with daylight behind it. An iron gate drops at t = 0 (seconds). */
export const Gate: React.FC<{ x: number; floor: number; s: number; t: number; up?: number }> = ({ x, floor, s, t, up = 0 }) => {
  const w = 760, h = 980;
  const p = up > 0 ? 1 - up : t < 0 ? 0 : t < 0.16 ? (t / 0.16) ** 2 : 1 - 0.03 * Math.abs(Math.sin((t - 0.16) * 22)) * Math.exp(-(t - 0.16) * 8);
  const arch = `M${-w / 2},0 V${-h + 300} Q${-w / 2},${-h} 0,${-h} Q${w / 2},${-h} ${w / 2},${-h + 300} V0Z`;
  return (
    <g>
      <Glow id="gateLight" x={x} y={floor - (h * s) / 2} r={h * s * 0.95} color="#ffdf9e" strength={0.6 * (1 - 0.75 * p)} />
      <g transform={`translate(${x},${floor}) scale(${s})`} stroke={C.ink} strokeWidth={10} strokeLinejoin="round">
        <path d={`M${-w / 2 - 90},0 V${-h + 280} Q${-w / 2 - 90},${-h - 100} 0,${-h - 100} Q${w / 2 + 90},${-h - 100} ${w / 2 + 90},${-h + 280} V0Z`} fill="#5b4d70" />
        <clipPath id="gateArch"><path d={arch} /></clipPath>
        <path d={arch} fill={p > 0.5 ? "#c79a5f" : "#ffe3a8"} />
        <g clipPath="url(#gateArch)">
          <g transform={`translate(0,${-(1 - p) * (h - 90)})`}>
            {[-300, -180, -60, 60, 180, 300].map((bx) => <path key={bx} d={`M${bx - 20},${-h - 40} V-44 L${bx},-4 L${bx + 20},-44 V${-h - 40}Z`} fill="#6b7783" />)}
            {[-820, -600, -380, -160].map((by) => <rect key={by} x={-w / 2 - 10} y={by} width={w + 20} height={34} fill="#8895a1" />)}
          </g>
        </g>
        <path d={arch} fill="none" />
      </g>
    </g>
  );
};

/** The lamps die one after the other: the place gets darker in three steps. t = seconds since the first one went out. */
export const LightsOut: React.FC<{ W: number; H: number; t: number }> = ({ W, H, t }) => (
  <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="#07050d" opacity={t < 0 ? 0 : t < 0.35 ? 0.16 : t < 0.7 ? 0.32 : 0.46} />
);
