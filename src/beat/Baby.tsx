import React from "react";
import { clamp, mix, noise, rnd } from "./motion";
import { INK, shade, st } from "./world";

/** Meep: one huge wet eye, far too many teeth, a tail that tells you how it feels. Feet at (x, y); about 230 tall at s = 1, so 0.45 is shoe sized and 3 is a cow. */
export interface BabyProps {
  x: number; y: number; s?: number; f?: 1 | -1; t: number;
  eye?: number; gx?: number; gy?: number; happy?: boolean; wet?: number; // eye 0 shut .. 1 open .. 1.15 huge
  mouth?: "smile" | "flat" | "open" | "wobble"; open?: number;
  wag?: number; walk?: number; knock?: number; sq?: number; rot?: number; hug?: number; dark?: number; hat?: boolean; brow?: number;
}
const FUR = "#58d3bd", FUR2 = "#8cf0dc", DEEP = "#2f9c93";
const fluff = (rx: number, ry: number, n: number, seed: number, d = 9) => { const at = (i: number, k: number) => { const a = (i / (n * 2)) * Math.PI * 2; return `${(Math.cos(a) * (rx + k)).toFixed(1)},${(Math.sin(a) * (ry + k)).toFixed(1)}`; }; return `M${at(0, 0)}${Array.from({ length: n }, (_, i) => `Q${at(i * 2 + 1.35, d * 2.2 + rnd(i + seed) * 7)} ${at(i * 2 + 2, 0)}`).join("")}Z`; }; // soft tufts, not spikes
export const Baby: React.FC<BabyProps> = ({ x, y, s = 1, f = 1, t, eye = 1, gx = 0.2, gy = 0, happy, wet = 0.5, mouth = "smile", open = 0, wag = 0, walk, knock = 0, sq = 1, rot = 0, hug = 0, dark = 0, hat, brow = 0 }) => {
  const id = React.useId().replace(/:/g, ""), c = (h: string) => shade(h, "#0b0818", dark), kn = Math.sin(t * 46) * 7 * knock;
  const tail = Math.sin(t * 21) * 34 * wag, step = (q: number) => (walk === undefined ? 0 : Math.max(0, Math.sin(walk * Math.PI * 2 + q)) * 20);
  const ex = gx * 14, ey = -132 + gy * 8, R = 60, op = clamp(eye, 0, 1.15);
  const mw = mix(22, 74, clamp(open)), mh = mix(12, 74, clamp(open)), my = -58 + clamp(open) * 6;
  const teeth = (up: boolean, n: number) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n * 2 - 1, w = mw * 1.0 / n, bx = u * mw * 0.96, by = my + (up ? -1 : 1) * Math.sqrt(Math.max(0, 1 - u * u)) * mh, l = (up ? 1 : -1) * mh * (0.34 + rnd(i + (up ? 0 : 9)) * 0.26); return <path key={`${up}${i}`} d={`M${bx - w},${by - (up ? 4 : -4)} L${bx + w * 0.1},${by + l} L${bx + w},${by - (up ? 4 : -4)}Z`} fill={c("#fffbe9")} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />; });
  return <g transform={`translate(${x},${y}) scale(${(s * f) / Math.sqrt(sq)},${s * sq}) rotate(${rot})`}>
    <defs><clipPath id={`e${id}`}><ellipse cx={ex} cy={ey} rx={R} ry={R * 1.04 * Math.max(0.01, op)} /></clipPath><clipPath id={`m${id}`}><ellipse cx={ex * 0.6} cy={my} rx={mw} ry={mh} /></clipPath></defs>
    <path d={`M-74,-46 Q${-140 + tail * 0.4},-30 ${-150 + tail},-104`} stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" /><path d={`M-74,-46 Q${-140 + tail * 0.4},-30 ${-150 + tail},-104`} stroke={c(DEEP)} strokeWidth={18} fill="none" strokeLinecap="round" />
    <g transform={`translate(${-152 + tail * 1.05},-116) rotate(${tail * 0.7})`}><path d={fluff(20, 26, 7, 3, 8)} fill={c(FUR2)} {...st} strokeWidth={7} /></g>
    {[-1, 1].map((q) => <g key={q} transform={`translate(${q * 44 + kn * q},${-step(q > 0 ? 0 : Math.PI)})`}><path d="M-20,-34 V-8 Q-30,4 -22,8 H26 Q36,2 22,-10 V-34Z" fill={c(DEEP)} {...st} strokeWidth={7} /><path d="M2,6 v-7 M14,5 v-7" stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>)}
    {[-1, 1].map((q) => <path key={q} d={`M${q * 46},-196 Q${q * 66},-262 ${q * 92},-252 Q${q * 98},-206 ${q * 76},-172Z`} fill={c(FUR2)} {...st} strokeWidth={8} transform={`rotate(${noise(t * 2, q + 3) * 5 + q * (op < 0.3 ? 10 : 0)})`} />)}
    <g transform="translate(0,-112)"><path d={fluff(104, 98, 21, 1)} fill={c(FUR)} {...st} strokeWidth={9} /><path d="M-84,34 Q-40,92 34,84 Q-60,110 -92,20Z" fill={c(DEEP)} opacity={0.55} /><path d="M-60,-66 Q-20,-96 34,-84" stroke={c(FUR2)} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.9} /></g>
    {/* eye */}
    <ellipse cx={ex} cy={ey} rx={R + 5} ry={R + 7} fill={c(DEEP)} />
    {happy ? <path d={`M${ex - 42},${ey + 14} Q${ex},${ey - 44} ${ex + 42},${ey + 14}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" /> : op < 0.12 ? <path d={`M${ex - 44},${ey + 2} Q${ex},${ey + 34} ${ex + 44},${ey + 2} M${ex - 26},${ey + 18} l-7,14 M${ex},${ey + 22} v15 M${ex + 26},${ey + 18} l7,14`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /> : <>
      <g clipPath={`url(#e${id})`}><ellipse cx={ex} cy={ey} rx={R} ry={R * 1.04} fill="#fff" /><circle cx={ex + gx * 17} cy={ey + gy * 17} r={44} fill="#ff9f43" stroke={INK} strokeWidth={5} /><circle cx={ex + gx * 19} cy={ey + gy * 19} r={33} fill={INK} /><circle cx={ex + gx * 17 + 15} cy={ey + gy * 17 - 18} r={14} fill="#fff" /><circle cx={ex + gx * 17 - 15} cy={ey + gy * 17 + 15} r={7} fill="#fff" />
        {wet > 0 ? <path d={`M${ex - 62},${ey + 38} q16,-10 31,0 t31,0 t31,0 t31,0 V${ey + 70} H${ex - 62}Z`} fill="#8fe3ff" opacity={0.75 * wet} /> : null}</g>
      <ellipse cx={ex} cy={ey} rx={R} ry={R * 1.04 * op} fill="none" stroke={INK} strokeWidth={8} /></>}
    {brow ? <path d={`M${ex - 40},${ey - 74 + brow * 9} Q${ex},${ey - 90} ${ex + 40},${ey - 74 - brow * 9}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /> : null}
    {[-1, 1].map((q) => <ellipse key={q} cx={ex + q * 74} cy={-78} rx={15} ry={9} fill="#ff9fb0" opacity={0.75 * (1 - dark)} />)}
    {/* mouth */}
    {mouth === "open" && open > 0.04 ? <g transform={`translate(${ex * 0.4},0)`}><ellipse cx={ex * 0.6} cy={my} rx={mw} ry={mh} fill="#5a1628" stroke={INK} strokeWidth={8} /><g clipPath={`url(#m${id})`}><ellipse cx={ex * 0.6} cy={my + mh * 0.75} rx={mw * 0.62} ry={mh * 0.55} fill="#ef6f86" /><g transform={`translate(${ex * 0.6},0)`}>{teeth(true, 9)}{teeth(false, 8)}</g></g><ellipse cx={ex * 0.6} cy={my} rx={mw} ry={mh} fill="none" stroke={INK} strokeWidth={8} /></g>
      : <g><path d={mouth === "smile" ? `M${ex - 28},-56 Q${ex},-32 ${ex + 28},-56` : mouth === "wobble" ? `M${ex - 28},-44 q8,-14 14,-3 t14,0 t14,-1 t13,2` : `M${ex - 18},-50 h36`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />{mouth === "smile" ? [-17, 13].map((q) => <path key={q} d={`M${ex + q - 8},-46 l7,15 l8,-14Z`} fill="#fffbe9" stroke={INK} strokeWidth={4} strokeLinejoin="round" />) : null}</g>}
    {/* stubby arms */}
    {[-1, 1].map((q) => { const a = mix(q * 24, q * -44, hug); return <g key={q} transform={`translate(${q * 92},-88) rotate(${q > 0 ? -a : -a})`}><path d="M-13,-8 Q-17,36 0,42 Q17,36 13,-8Z" fill={c(FUR)} {...st} strokeWidth={7} /></g>; })}
    {hat ? <g transform="translate(4,-204) rotate(-9)"><path d="M-74,8 Q0,-14 74,8 L68,24 Q0,4 -68,24Z" fill="#c24545" {...st} strokeWidth={8} /><path d="M-46,4 Q-46,-74 0,-76 Q46,-74 46,4 Q0,-10 -46,4Z" fill="#d9574f" {...st} strokeWidth={8} /><path d="M-46,-8 Q0,-24 46,-8" stroke="#ffd35c" strokeWidth={11} fill="none" /></g> : null}
  </g>;
};
/** Milo's shirt with something in it. Drawn over his body: (x, y, s) are the same numbers his Toon gets. */
export const Belly: React.FC<{ x: number; y: number; s: number; f?: 1 | -1; slide?: number; peek?: number; gx?: number; t: number; button?: number }> = ({ x, y, s, slide = 0, peek = 0, gx = 0, t, button = 1 }) => {
  const id = React.useId().replace(/:/g, ""), w = Math.sin(t * 9) * 3;
  return <g transform={`translate(${x + slide * 46 * s},${y - 285 * s}) scale(${s})`}>
    <defs><clipPath id={id}><path d={`M0,-46 Q${54 * peek},0 0,46 Q${-54 * peek},0 0,-46Z`} /></clipPath></defs>
    <path d={`M-66,-84 Q-150,-30 ${-128 - w},44 Q-80,112 0,110 Q80,112 ${128 + w},44 Q150,-30 66,-84 Q0,-104 -66,-84Z`} fill="#3f6ea6" {...st} strokeWidth={8} /><path d="M-116,62 Q0,112 116,62" stroke="#ffd35c" strokeWidth={13} fill="none" /><path d="M-104,-20 q-14,40 6,66 M96,-34 q20,30 10,60" stroke="#2c5180" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M0,-94 V108" stroke={INK} strokeWidth={5} opacity={0.6} />
    {peek > 0.03 ? <><g clipPath={`url(#${id})`}><rect x={-60} y={-60} width={120} height={120} fill="#fff" /><circle cx={gx * 9} cy={2} r={23} fill="#ff9f43" stroke={INK} strokeWidth={4} /><circle cx={gx * 10} cy={2} r={16} fill={INK} /><circle cx={gx * 9 + 7} cy={-7} r={6} fill="#fff" /></g><path d={`M0,-46 Q${54 * peek},0 0,46 Q${-54 * peek},0 0,-46Z`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></> : null}
    {[-58, 62].map((q, i) => (i === 1 && button < 1 ? null : <circle key={q} cx={0} cy={q} r={10} fill="#ffd35c" stroke={INK} strokeWidth={5} />))}
  </g>;
};
