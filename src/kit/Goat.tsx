import React from "react";
import { C } from "./style";

/**
 * PLACEHOLDER Nibs: small goat that eats anything. Flat shapes, ink outline, dot eye.
 * x = between the hooves, floor = ground line. chew 0..1 animates the jaw.
 */
export interface GoatLook { coat: string; shade: string; horn: string }
export const NIBS_LOOK: GoatLook = { coat: "#ece7dc", shade: "#c9c1b2", horn: "#8a7a63" };

export const Goat: React.FC<{ x: number; floor: number; facing?: 1 | -1; scale?: number; phase?: number; walking?: boolean; chew?: number; look?: GoatLook; mouthOpen?: number; brow?: number; eyeGlow?: number; asleep?: boolean; mouthful?: React.ReactNode; badge?: string }> = ({
  x, floor, facing = 1, scale = 1, phase = 0, walking = false, chew = 0, look = NIBS_LOOK, mouthOpen = 0, brow, eyeGlow = 0, asleep, mouthful, badge,
}) => {
  const ink = C.ink;
  const legLen = asleep ? 8 : 62; // asleep: curled up on the floor
  const bodyY = -legLen - 26;
  const swing = (k: number) => (walking ? Math.sin((phase + k) * Math.PI * 2) * 0.4 : 0);
  const leg = (hx: number, k: number, color: string) => {
    const a = swing(k);
    const fx = hx + Math.sin(a) * legLen;
    const fy = Math.min(0, bodyY + 14 + Math.cos(a) * legLen);
    return (
      <g key={`${hx}${k}`}>
        <line x1={hx} y1={bodyY + 14} x2={fx} y2={fy} stroke={ink} strokeWidth={22} strokeLinecap="round" />
        <line x1={hx} y1={bodyY + 14} x2={fx} y2={fy} stroke={color} strokeWidth={10} strokeLinecap="round" />
        <rect x={fx - 9} y={fy - 8} width={18} height={10} rx={3} fill="#3a2f28" />
      </g>
    );
  };
  const hx = 70;
  const hy = asleep ? bodyY + 2 : bodyY - 44;
  const jaw = 6 + 10 * Math.max(chew, Math.min(1, mouthOpen));
  const gape = Math.max(0, mouthOpen - 1); // above 1 = mouth wide open for a bite
  return (
    <g transform={`translate(${x},${floor}) scale(${scale * facing},${scale})`}>
      {asleep ? null : leg(-40, 0.5, look.shade)}
      {asleep ? null : leg(40, 0, look.shade)}
      {/* stub tail */}
      <path d={`M-66,${bodyY - 18} q-14,-16 -4,-30`} stroke={ink} strokeWidth={18} strokeLinecap="round" fill="none" />
      <path d={`M-66,${bodyY - 18} q-14,-16 -4,-30`} stroke={look.coat} strokeWidth={8} strokeLinecap="round" fill="none" />
      {/* round body */}
      <ellipse cx={0} cy={bodyY} rx={72} ry={40} fill={look.coat} stroke={ink} strokeWidth={7} />
      {asleep ? [-50, 8].map((lx) => (
        // legs tucked under him
        <g key={lx} strokeLinecap="round"><path d={`M${lx},-8 h44`} stroke={ink} strokeWidth={22} /><path d={`M${lx},-8 h38`} stroke={look.coat} strokeWidth={10} /></g>
      )) : <>{leg(-28, 0, look.coat)}{leg(52, 0.5, look.coat)}</>}
      {/* he swallowed something: it lights up inside him */}
      {eyeGlow > 0 ? <g opacity={eyeGlow}><ellipse cx={4} cy={bodyY + 4} rx={46} ry={24} fill="#5fe3d0" opacity={0.55} /><ellipse cx={4} cy={bodyY + 4} rx={27} ry={14} fill="#eafffb" /></g> : null}
      {/* neck + head */}
      <path d={`M44,${bodyY - 14} L${hx - 6},${hy + 18}`} stroke={ink} strokeWidth={38} strokeLinecap="round" />
      <path d={`M44,${bodyY - 14} L${hx - 6},${hy + 18}`} stroke={look.coat} strokeWidth={24} strokeLinecap="round" />
      {/* horns */}
      <path d={`M${hx - 12},${hy - 26} q-6,-30 -26,-34`} stroke={ink} strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d={`M${hx - 12},${hy - 26} q-6,-30 -26,-34`} stroke={look.horn} strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d={`M${hx + 4},${hy - 28} q0,-30 -16,-40`} stroke={ink} strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d={`M${hx + 4},${hy - 28} q0,-30 -16,-40`} stroke={look.horn} strokeWidth={7} strokeLinecap="round" fill="none" />
      {/* head + long snout */}
      <ellipse cx={hx + 6} cy={hy} rx={34} ry={30} fill={look.coat} stroke={ink} strokeWidth={7} />
      <path d={`M${hx + 22},${hy - 10} q36,2 42,20 q-6,12 -40,10Z`} fill={look.coat} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${hx + 26},${hy + 18} q24,${jaw} 34,${jaw - 4}`} stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      {gape > 0 ? <path d={`M${hx + 22},${hy + 10} L${hx + 66},${hy + 8} L${hx + 58},${hy + 14 + 34 * gape} L${hx + 24},${hy + 18 + 22 * gape}Z`} fill="#7a2f3a" stroke={ink} strokeWidth={6} strokeLinejoin="round" /> : null}
      {/* beard */}
      <path d={`M${hx + 30},${hy + 24} q-2,22 -12,30 q-4,-16 2,-30Z`} fill={look.shade} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      {/* something he is chewing on, sticking out of the front of his mouth */}
      {mouthful ? <g transform={`translate(${hx + 48},${hy + 16}) rotate(${10 + 9 * chew})`}>{mouthful}</g> : null}
      {/* ear */}
      <path d={`M${hx - 18},${hy - 4} q-34,-2 -40,14 q22,4 40,-4Z`} fill={look.shade} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      {/* eye (horizontal goat pupil) + nostril */}
      {asleep ? <path d={`M${hx + 2},${hy - 8} q12,12 24,0`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" /> : <>
        <circle cx={hx + 14} cy={hy - 6} r={9} fill="#f6e7a8" stroke={ink} strokeWidth={3} />
        <rect x={hx + 9} y={hy - 8} width={10} height={4} rx={2} fill={ink} />
      </>}
      <circle cx={hx + 58} cy={hy + 4} r={4} fill={ink} />
      {eyeGlow > 0 ? <circle cx={hx + 14} cy={hy - 6} r={9} fill="#5fe3d0" opacity={eyeGlow} stroke={ink} strokeWidth={3} /> : null}
      {brow != null ? <line x1={hx + 0} y1={hy - 17 + brow * 5} x2={hx + 28} y2={hy - 17 - brow * 6} stroke={ink} strokeWidth={7} strokeLinecap="round" /> : null}
      {/* placeholder collar with a brass tag: tells Nibs apart from any other goat */}
      <path d={`M${hx - 28},${hy + 16} L${hx + 2},${hy + 36}`} stroke={ink} strokeWidth={17} strokeLinecap="round" />
      <path d={`M${hx - 28},${hy + 16} L${hx + 2},${hy + 36}`} stroke="#2fb8a6" strokeWidth={8} strokeLinecap="round" />
      {badge ? (
        // a staff card clipped to the collar; flipped back so the word reads the right way round
        <g transform={`translate(${hx - (asleep ? 30 : 8)},${hy + (asleep ? -10 : 38)}) scale(${facing},1)`}>
          <rect x={-31} y={0} width={62} height={44} rx={6} fill="#f2f0e6" stroke={ink} strokeWidth={5} />
          <rect x={-28.5} y={8} width={57} height={20} fill="#c43a3a" />
          <text y={24} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={17} fill="#fff">{badge}</text>
          <path d="M-20,35 H20" stroke="#9aa3ab" strokeWidth={4} />
        </g>
      ) : <circle cx={hx - 8} cy={hy + 44} r={9} fill="#c9d3d8" stroke={ink} strokeWidth={4} />}
    </g>
  );
};
