import React from "react";
import { Glow } from "../kit/Atmos";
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
export const StaffDoor: React.FC<{ x: number; floor: number; s: number; frame: number; open?: number }> = ({ x, floor, s, frame, open = 0 }) => {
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
            <circle cx={w - 44} cy={-h * 0.46} r={20} fill="#c4ccd3" />
            <path d={`M${w - 44},${-h * 0.46 + 30} v26`} strokeWidth={8} />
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
