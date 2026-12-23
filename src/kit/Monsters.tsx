import React from "react";
import { Glow } from "./Atmos";
import { C } from "./style";

/**
 * PLACEHOLDER monsters, original to this series.
 * Thrum: an eyeless pit boss. It hunts by sound: big ear fans, and a furnace in its chest that
 * beats in time with the heart it is hunting.
 */
export const Thrum: React.FC<{ x: number; floor: number; scale?: number; facing?: 1 | -1; frame: number; jaw?: number; swipe?: number; sunk?: boolean; id?: string }> = ({ x, floor, scale = 1, facing = 1, frame, jaw = 0.2, swipe = 0, sunk = false, id = "th" }) => {
  const beatT = frame % 24;
  const beat = beatT < 5 ? 1 - beatT / 5 : beatT > 7 && beatT < 12 ? 0.7 * (1 - (beatT - 7) / 5) : 0;
  const br = Math.sin(frame / 16) * 6;
  const ear = Math.sin(frame / 5) * 3 + beat * 8;
  const st = { stroke: C.ink, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const stone = "#4d4358";
  const dark = "#352d40";
  const lite = "#6a5d78";
  const j = 14 + jaw * 74;
  const arm = (side: 1 | -1) => {
    const up = side === 1 ? swipe : 0;
    const ex = side * 330;
    const ey = -300 - up * 260;
    const hx = side * (330 + up * 60);
    const hy = -40 - up * 520;
    return (
      <g key={side}>
        <path d={`M${side * 190},${-470 + br} Q${ex + side * 50},${ey - 60} ${hx},${hy}`} fill="none" stroke={C.ink} strokeWidth={112} strokeLinecap="round" />
        <path d={`M${side * 190},${-470 + br} Q${ex + side * 50},${ey - 60} ${hx},${hy}`} fill="none" stroke={side === 1 ? stone : dark} strokeWidth={94} strokeLinecap="round" />
        {[-1, 0, 1].map((k) => <path key={k} d={`M${hx + k * 40 - 18},${hy + 10} L${hx + k * 48 + side * 6},${hy + 74} L${hx + k * 40 + 18},${hy + 10}Z`} fill="#d8cfc0" {...st} strokeWidth={7} transform={up ? `rotate(${-side * 150 * up} ${hx} ${hy})` : undefined} />)}
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${floor}) scale(${scale * facing},${scale})`}>
      {sunk ? <path d="M-250,-20 L-230,1400 H230 L250,-20Z" fill={dark} {...st} /> : null}
      {arm(-1)}
      {/* back plates */}
      {[-210, -110, 0, 110, 210].map((px, i) => <path key={i} d={`M${px - 62},${-520 + Math.abs(px) * 0.35 + br} L${px * 1.12},${-700 + Math.abs(px) * 0.5 + br} L${px + 62},${-520 + Math.abs(px) * 0.35 + br}Z`} fill={dark} {...st} />)}
      <path d={`M-250,0 Q-300,${-420 + br} -150,${-560 + br} Q0,${-640 + br} 150,${-560 + br} Q300,${-420 + br} 250,0Z`} fill={stone} {...st} />
      <path d={`M-190,-60 Q-215,-330 -120,${-460 + br} M196,-80 Q212,-320 130,${-440 + br}`} fill="none" stroke={lite} strokeWidth={14} strokeLinecap="round" />
      {/* chest furnace behind ribs */}
      <Glow id={`${id}g`} x={0} y={-190} r={250 + beat * 130} color="#ff4a3d" strength={0.5 + beat * 0.45} />
      <path d="M0,-300 Q110,-280 104,-180 Q96,-80 0,-60 Q-96,-80 -104,-180 Q-110,-280 0,-300Z" fill="#2a0f16" {...st} />
      <path d="M0,-86 L-62,-168 Q-72,-236 -28,-236 Q-4,-234 0,-206 Q4,-234 28,-236 Q72,-236 62,-168Z" fill={beat > 0.3 ? "#ffd0a0" : "#ff5a47"} transform={`translate(0,-166) scale(${1 + beat * 0.2}) translate(0,166)`} />
      {[-262, -206, -150, -98].map((ry, i) => <path key={i} d={`M-${108 - i * 5},${ry} Q0,${ry + 34} ${108 - i * 5},${ry}`} fill="none" stroke={C.ink} strokeWidth={24} strokeLinecap="round" />)}
      {[-262, -206, -150, -98].map((ry, i) => <path key={i} d={`M-${108 - i * 5},${ry} Q0,${ry + 34} ${108 - i * 5},${ry}`} fill="none" stroke="#cfc4b4" strokeWidth={11} strokeLinecap="round" />)}
      {/* head: no eyes */}
      <g transform={`translate(40,${-452 + br}) rotate(${-jaw * 8})`}>
        {[-1, 1].map((k) => (
          <g key={k} transform={`translate(${k * 96},-40) rotate(${k * (20 + ear)})`}>
            <path d="M0,20 Q-74,-90 -58,-190 Q-20,-160 0,-206 Q22,-160 60,-190 Q74,-90 0,20Z" fill="#8a4a5a" {...st} />
            <path d="M0,0 L-36,-150 M0,0 L0,-160 M0,0 L36,-150" stroke={C.ink} strokeWidth={5} />
          </g>
        ))}
        <path d={`M-104,${40} Q0,${64 + j * 1.6} 112,40 L96,${30 + j} Q0,${80 + j * 1.5} -88,${30 + j}Z`} fill={dark} {...st} />
        <path d={`M-104,30 L112,30 L94,${22 + j} Q0,${52 + j * 1.3} -86,${22 + j}Z`} fill="#6d1722" {...st} strokeWidth={6} />
        {[-70, -28, 16, 60].map((k, i) => <path key={i} d={`M${k - 16},${34 + j * 0.92} L${k},${j * 0.92 - 4} L${k + 16},${34 + j * 0.92}Z`} fill="#efe6d4" {...st} strokeWidth={5} />)}
        <path d="M-118,34 Q-126,-104 0,-112 Q130,-104 126,34 Q66,52 0,40 Q-60,52 -118,34Z" fill={lite} {...st} />
        <path d="M-66,-30 Q0,-52 72,-30 M-48,-58 Q4,-74 54,-58" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        {[-88, -44, 4, 50, 94].map((k, i) => <path key={i} d={`M${k - 18},34 L${k},${78} L${k + 18},34Z`} fill="#efe6d4" {...st} strokeWidth={5} />)}
      </g>
      {arm(1)}
    </g>
  );
};

/** PLACEHOLDER dustrat: a rat made of floor sweepings. Small, round, many. */
export const Dustrat: React.FC<{ x: number; floor: number; scale?: number; facing?: 1 | -1; frame: number; walking?: boolean; angry?: boolean; dead?: boolean }> = ({ x, floor, scale = 1, facing = 1, frame, walking, angry = true, dead = false }) => {
  const st = { stroke: C.ink, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const hop = walking ? Math.abs(Math.sin(frame / 2.4)) * 14 : 0;
  const spikes = Array.from({ length: 15 }, (_, i) => {
    const a = Math.PI + (i / 14) * Math.PI * 1.12 - 0.06;
    const rr = i % 2 ? 96 + ((i * 13) % 12) : 74;
    return `${Math.cos(a) * rr * 1.2},${-66 + Math.sin(a) * rr}`;
  });
  return (
    <g transform={`translate(${x},${floor - hop * scale}) scale(${scale * facing},${scale})`}>
      <path d={`M-80,-40 q-60,${-10 + 14 * Math.sin(frame / 4)} -90,-50 q-14,-30 10,-40`} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
      <path d={`M-80,-40 q-60,${-10 + 14 * Math.sin(frame / 4)} -90,-50 q-14,-30 10,-40`} fill="none" stroke="#c98a8a" strokeWidth={6} strokeLinecap="round" />
      <path d={`M${spikes.join(" L")} L104,-20 Q0,14 -96,-16Z`} fill="#8f8698" {...st} />
      <circle cx={34} cy={-130} r={26} fill="#a99fb2" {...st} />
      <circle cx={34} cy={-130} r={11} fill="#c98a8a" />
      <path d="M50,-104 Q116,-92 142,-48 Q108,-22 58,-30Z" fill="#a99fb2" {...st} />
      <circle cx={142} cy={-50} r={9} fill="#e08a8a" stroke={C.ink} strokeWidth={4} />
      {dead ? <path d="M70,-84 l24,24 M94,-84 l-24,24" {...st} /> : <circle cx={82} cy={-72} r={13} fill="#ff5a47" stroke={C.ink} strokeWidth={5} />}
      {angry ? <path d="M62,-94 L98,-80" {...st} /> : null}
      <path d="M112,-32 l4,20 l12,-20" fill="#efe6d4" {...st} strokeWidth={4} />
      <path d="M-46,-8 v8 M-10,-4 v6 M50,-10 v10" {...st} strokeWidth={13} />
    </g>
  );
};
