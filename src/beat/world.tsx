import React from "react";
import { C } from "../kit/style";
import { clamp, ez, mix, noise, rnd } from "./motion";

export const W = 1080, H = 1920;
const INK = C.ink;
const st = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Camera: looks at (x, y) in the scene. Layers with depth d < 1 move less (far away), d > 1 move more (close to the lens). */
export interface CamState { x: number; y: number; z: number; r?: number; shake?: number }
const Ctx = React.createContext<{ cam: CamState; t: number }>({ cam: { x: W / 2, y: H / 2, z: 1 }, t: 0 });
export const Camera: React.FC<{ cam: CamState; t: number; children: React.ReactNode }> = ({ cam, t, children }) => <Ctx.Provider value={{ cam, t }}>{children}</Ctx.Provider>;
export const Layer: React.FC<{ d?: number; children: React.ReactNode }> = ({ d = 1, children }) => {
  const { cam, t } = React.useContext(Ctx);
  const k = cam.shake ?? 0;
  const sx = noise(t * 26, 3) * k, sy = noise(t * 26, 8) * k, r = (cam.r ?? 0) + noise(t * 20, 5) * k * 0.03;
  const z = 1 + (cam.z - 1) * (d < 1 ? mix(0.35, 1, d) : d);
  return <g transform={`translate(${W / 2 + sx * d},${H / 2 + sy * d}) rotate(${r}) scale(${z}) translate(${-W / 2 - (cam.x - W / 2) * d},${-H / 2 - (cam.y - H / 2) * d})`}>{children}</g>;
};
/** Shake that starts at `at` and dies away. */
export const quake = (t: number, at: number, amp: number, decay = 7) => (t < at ? 0 : amp * Math.exp(-(t - at) * decay));

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="vig" cx="0.5" cy="0.46" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#05020c" stopOpacity={0.72} /></radialGradient>
    <linearGradient id="capfade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#06030e" stopOpacity={0} /><stop offset="0.6" stopColor="#06030e" stopOpacity={0.34} /><stop offset="1" stopColor="#06030e" stopOpacity={0.55} /></linearGradient>
  </defs>
);
export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number; ry?: number }> = ({ x, y, r, c, o = 0.7, ry }) => {
  const id = React.useId().replace(/:/g, "");
  return r <= 0 || o <= 0 ? null : <g style={{ mixBlendMode: "screen" }}><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.38} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} /></g>;
};
export const Grad: React.FC<{ stops: [number, string][]; x?: number; y?: number; w?: number; h?: number }> = ({ stops, x = -W, y = -H, w = W * 3, h = H * 3 }) => {
  const id = React.useId().replace(/:/g, "");
  return <><defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient></defs><rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} /></>;
};
export const Dust: React.FC<{ t: number; n?: number; c?: string; up?: number; size?: number; seed?: number; o?: number }> = ({ t, n = 26, c = "#fff", up = 40, size = 5, seed = 0, o = 0.5 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const a = rnd(i + seed * 91), b = rnd(i * 3.7 + seed), y = (((b * 2400 - t * up * (0.5 + a)) % 2400) + 2400) % 2400 - 240; return <circle key={i} cx={a * 1300 - 110 + Math.sin(t * 1.3 + i) * 22} cy={y} r={size * (0.4 + rnd(i * 7.1))} fill={c} opacity={o * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i)))} />; })}</g>
);
/** Speed streaks. ang 90 = things rush up past us. */
export const Streaks: React.FC<{ t: number; v?: number; n?: number; c?: string; o?: number; seed?: number; w?: number }> = ({ t, v = 3600, n = 16, c = "#fff", o = 0.35, seed = 0, w = 7 }) => (
  <g stroke={c} strokeLinecap="round" opacity={o}>{Array.from({ length: n }, (_, i) => { const x = rnd(i * 1.7 + seed) * W * 1.2 - W * 0.1, len = 160 + rnd(i * 2.3) * 420; const y = H + 400 - ((t * v * (0.7 + rnd(i) * 0.6) + rnd(i * 5.1) * 3200) % 3200); return <line key={i} x1={x} x2={x} y1={y} y2={y + len} strokeWidth={w * (0.4 + rnd(i * 9))} />; })}</g>
);
/** Impact: a star burst with lines, on for about 5 frames. */
export const Burst: React.FC<{ x: number; y: number; t: number; at: number; r?: number; c?: string; n?: number }> = ({ x, y, t, at, r = 300, c = "#fff6d0", n = 12 }) => {
  const q = (t - at) / 0.24;
  if (q < 0 || q > 1) return null;
  const k = 0.5 + 0.7 * Math.sqrt(q);
  return <g transform={`translate(${x},${y})`} opacity={1 - q * q}>
    {q < 0.55 ? <path d={`M${Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI, q2 = i % 2 ? 0.42 : 0.8 + rnd(i) * 0.3; return `${Math.cos(a) * r * 0.6 * k * q2},${Math.sin(a) * r * 0.6 * k * q2}`; }).join("L")}Z`} fill={c} {...st} /> : null}
    {Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2 + rnd(i); return <line key={i} x1={Math.cos(a) * r * k * 0.8} y1={Math.sin(a) * r * k * 0.8} x2={Math.cos(a) * r * k * 1.25} y2={Math.sin(a) * r * k * 1.25} stroke={c} strokeWidth={12} strokeLinecap="round" />; })}
  </g>;
};
export const Puff: React.FC<{ x: number; y: number; t: number; at: number; s?: number; c?: string; n?: number }> = ({ x, y, t, at, s = 1, c = "#cfc3dc", n = 7 }) => {
  const q = (t - at) / 0.55;
  if (q < 0 || q > 1) return null;
  return <g>{Array.from({ length: n }, (_, i) => { const a = Math.PI + (i / (n - 1)) * Math.PI, d = (60 + rnd(i) * 90) * s * Math.sqrt(q) * 1.6; return <circle key={i} cx={x + Math.cos(a) * d * 1.5} cy={y + Math.sin(a) * d * 0.55} r={(18 + rnd(i * 3) * 26) * s * (1 - q)} fill={c} stroke={INK} strokeWidth={5 * s} />; })}</g>;
};
export const Flash: React.FC<{ t: number; at: number; c?: string; len?: number; o?: number }> = ({ t, at, c = "#fff", len = 0.13, o = 0.85 }) => { const q = (t - at) / len; return q < 0 || q > 1 ? null : <rect width={W} height={H} fill={c} opacity={o * (1 - q)} />; };

/** Looking straight up (dir 1) or down (-1) a long shaft: rings of rock sliding toward a far opening. */
export const Tunnel: React.FC<{ t: number; cx: number; cy: number; v?: number; near?: string; far?: string; hole: number; n?: number }> = ({ t, cx, cy, v = 5, near = "#2a1d4a", far = "#8d5a86", hole, n = 13 }) => {
  const rings = [];
  const shift = t * v;
  for (let i = 0; i < n; i++) {
    const k = i + (shift - Math.floor(shift)); // grows with distance as we fall away
    const id = i - Math.floor(shift);
    const r = hole + 1500 * Math.exp(-k * 0.36) - 1500 * Math.exp(-n * 0.36);
    const q = clamp(k / n);
    const pts = Array.from({ length: 18 }, (_, j) => { const a = (j / 18) * Math.PI * 2 + rnd(id) * 0.4; const rr = r * (0.93 + rnd(id * 13 + j) * 0.2); return `${cx + (rr * Math.cos(a))},${cy + rr * Math.sin(a) * 1.06}`; }).join("L");
    rings.push(<path key={i} d={`M${pts}Z`} fill={shade(near, far, clamp(q * q + (rnd(id * 5) - 0.5) * 0.13))} stroke={INK} strokeWidth={Math.max(2, 13 * (1 - q))} strokeLinejoin="round" />);
  }
  return <g><rect x={-W} y={-H} width={W * 3} height={H * 3} fill={near} />{rings}</g>;
};
export const shade = (a: string, b: string, t: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(",")})`; };

/** Broken rock wall: `side` -1 left, 1 right. Drawn long, repeat every 1600 so it can scroll. */
export const RockSide: React.FC<{ side: 1 | -1; edge: number; c: string; hi: string; scroll?: number; seed?: number }> = ({ side, edge, c, hi, scroll = 0, seed = 0 }) => {
  const P = 1600, n = 10, off = ((scroll % P) + P) % P;
  const px = (i: number) => edge + side * (rnd(((i + n) % n) + seed * 31) - 0.5) * 190;
  const pts: string[] = [];
  for (let i = -n; i <= n * 3; i++) pts.push(`${px(i)},${(i / n) * P}`, `${px(i) + side * 34},${((i + 0.5) / n) * P}`);
  const far = edge + side * 1600;
  return <g transform={`translate(0,${-off})`}><path d={`M${far},${-P} L${pts.join("L")} L${far},${P * 3}Z`} fill={c} {...st} strokeWidth={11} />
    {Array.from({ length: 24 }, (_, i) => { const j = i % 8, y = (i / 8) * P - 400 + rnd(j + seed) * 90, x = edge + side * (130 + rnd(j * 3 + seed) * 330); return <path key={i} d={`M${x},${y} l${70 * side},${-26} l${90 * side},${20} l${-20 * side},${60} l${-110 * side},${10}Z`} fill={hi} opacity={0.55} />; })}</g>;
};

export const Mop: React.FC<{ len?: number; wet?: boolean; sway?: number }> = ({ len = 400, wet, sway = 0 }) => (
  <g><path d={`M0,0 V${len}`} stroke={INK} strokeWidth={27} strokeLinecap="round" /><path d={`M0,0 V${len}`} stroke="#c58a4a" strokeWidth={12} strokeLinecap="round" />
    <path d={`M-30,${len - 6} h60 v24 h-60Z`} fill="#8a93a5" {...st} strokeWidth={7} />
    <path d={`M-34,${len + 16} Q${-70 + sway},${len + 60} ${-74 + sway},${len + 112} l22,-8 l10,18 l20,-14 l14,20 l18,-20 l18,14 l14,-18 l20,6 Q${66 + sway * 0.4},${len + 60} 34,${len + 16}Z`} fill={wet ? "#b9d6cf" : "#efe9da"} {...st} strokeWidth={8} />
    {[-36, -6, 24].map((x) => <path key={x} d={`M${x * 0.6},${len + 26} Q${x + sway * 0.6},${len + 60} ${x + sway * 0.8},${len + 92}`} stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />)}</g>
);
export const Bucket: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M-78,-130 L78,-130 L60,0 L-60,0Z" fill="#8e9bb3" {...st} /><ellipse cy={-130} rx={78} ry={20} fill="#5e6a82" {...st} /><path d="M-70,-90 H70" stroke="#c9d3e4" strokeWidth={9} opacity={0.7} /></g>;

/** Open hand, palm to us, fingers up. fist 0..1 closes it. */
export const BigHand: React.FC<{ skin?: string; sleeve?: string; curl?: number; glow?: string; k?: number }> = ({ skin = "#ffe0c2", sleeve = "#3f6ea6", curl = 0, glow, k = 0 }) => {
  const F = [[-74, -92, -16, 158], [-26, -112, -5, 186], [26, -108, 5, 176], [74, -82, 17, 138]];
  const c = glow && k > 0 ? shade(hex(skin), hex(glow), k * 0.55) : skin;
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M-62,90 L-74,560 L74,560 L62,90Z" fill={skin} {...st} strokeWidth={12} />
    <path d="M-98,230 L-128,900 L128,900 L98,230 Q0,262 -98,230Z" fill={sleeve} {...st} strokeWidth={13} /><path d="M-98,232 Q0,264 98,232 L103,284 Q0,316 -103,284Z" fill="#fff" opacity={0.18} />
    {F.map(([x, y, a, l], i) => <g key={i} transform={`translate(${x},${y}) rotate(${a})`}><path d={`M0,30 V${-l * (1 - curl * 0.55)}`} stroke={INK} strokeWidth={66} /></g>)}
    <path d="M86,40 Q150,10 166,-62" stroke={INK} strokeWidth={70} fill="none" />
    <path d="M-104,-70 Q0,-140 104,-64 Q124,60 66,130 Q0,160 -66,130 Q-124,60 -104,-70Z" fill={c} {...st} strokeWidth={13} />
    {F.map(([x, y, a, l], i) => <g key={i} transform={`translate(${x},${y}) rotate(${a})`}><path d={`M0,36 V${-l * (1 - curl * 0.55)}`} stroke={c} strokeWidth={43} /></g>)}
    <path d="M76,46 Q150,10 166,-62" stroke={c} strokeWidth={46} fill="none" />
    <path d="M-70,-20 Q-10,10 40,-34 M66,-30 Q14,30 22,104" stroke="#c98f72" strokeWidth={7} fill="none" opacity={0.85} />
  </g>;
};
const hex = (h: string) => h;

export const Mouth: React.FC<{ open: number; t: number; w: number }> = ({ open, t, w }) => {
  const h = w * 0.62 * open, n = 15;
  const id = React.useId().replace(/:/g, "");
  const p = (i: number, k: number): [number, number] => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * w * k, Math.sin(a) * h * k]; };
  return <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#ffb03a" /><stop offset="0.35" stopColor="#e2322f" /><stop offset="1" stopColor="#4a0a22" /></radialGradient></defs>
    <ellipse rx={w * 1.16} ry={h * 1.2 + w * 0.05} fill="#3a1f3f" {...st} strokeWidth={14} />
    <ellipse rx={w} ry={h} fill={`url(#${id})`} {...st} strokeWidth={14} />
    <ellipse rx={w * 0.42} ry={h * 0.4} cy={h * 0.1} fill="#2a0414" />
    <path d={`M${-w * 0.36},${h * 0.96} Q${-w * 0.3},${h * (0.1 + 0.05 * Math.sin(t * 9))} ${w * 0.04},${h * 0.16} Q${w * 0.34},${h * 0.2} ${w * 0.36},${h * 0.95}Z`} fill="#d3506a" {...st} />
    {open > 0.15 ? Array.from({ length: n }, (_, i) => { const a = p(i - 0.36, 1.02), b = p(i + 0.36, 1.02), c = p(i, 0.66 + rnd(i) * 0.1); return <path key={i} d={`M${a} L${c} L${b}Z`} fill="#f6ecd2" {...st} strokeWidth={8} />; }) : null}
  </g>;
};

/** Stone that picks your power. g = how lit it is. */
export const Stone: React.FC<{ g: number; c?: string; t: number }> = ({ g, c = "#7fe9ff", t }) => (
  <g>{g > 0 ? <Glow x={0} y={-330} r={620 * (0.9 + 0.1 * Math.sin(t * 5))} c={c} o={0.75 * g} /> : null}
    <path d="M-190,0 L210,0 L180,-46 L-160,-46Z" fill="#4a4468" {...st} /><path d="M-240,40 L256,40 L236,-4 L-216,-4Z" fill="#3b3558" {...st} />
    <path d="M-140,-46 L-168,-420 L-84,-640 L34,-700 L140,-580 L170,-280 L132,-46Z" fill={shade("#3d3a55", "#2f8fae", g)} {...st} strokeWidth={12} />
    <path d="M-84,-640 L-40,-430 L-70,-46 L-140,-46 L-168,-420Z" fill={shade("#56527a", "#8ff1ff", g)} opacity={0.75} /><path d="M34,-700 L-40,-430 L140,-580Z" fill={shade("#6a668e", "#e2fdff", g)} opacity={0.8} />
    <path d="M-10,-330 l40,-60 l-14,90 l50,40 M-60,-200 l50,30 l-20,70" stroke={shade("#2a2744", "#eaffff", g)} strokeWidth={9} fill="none" />
  </g>
);
export const LightSword: React.FC<{ len: number; w: number; c?: string; o?: number }> = ({ len, w, c = "#ffd257", o = 1 }) => (
  <g opacity={o}><path d={`M${-w / 2},0 L${-w / 2},${-len + w * 0.7} L0,${-len} L${w / 2},${-len + w * 0.7} L${w / 2},0Z`} fill={c} stroke="#fff8dc" strokeWidth={16} strokeLinejoin="round" /><path d={`M${-w * 0.16},-20 L${-w * 0.16},${-len + w * 0.8} L0,${-len + w * 0.5} L${w * 0.16},${-len + w * 0.8} L${w * 0.16},-20Z`} fill="#fffbe8" opacity={0.85} />
    <path d={`M${-w * 0.86},-6 L${w * 0.86},-6 L${w * 0.74},34 L${-w * 0.74},34Z`} fill="#e89a2b" stroke="#fff8dc" strokeWidth={10} strokeLinejoin="round" /><rect x={-w * 0.12} y={34} width={w * 0.24} height={w * 0.62} fill="#e89a2b" stroke="#fff8dc" strokeWidth={9} /></g>
);
export const LightShield: React.FC<{ r: number; o?: number }> = ({ r, o = 1 }) => <g opacity={o}><circle r={r} fill="#ffcf3a" fillOpacity={0.82} stroke="#fff8dc" strokeWidth={r * 0.09} /><circle r={r * 0.66} fill="none" stroke="#fff3c0" strokeWidth={r * 0.07} /><path d={`M0,${-r * 0.42} L${r * 0.36},0 L0,${r * 0.42} L${-r * 0.36},0Z`} fill="#fffbe8" stroke="#e89a2b" strokeWidth={r * 0.05} strokeLinejoin="round" /></g>;

/** Big dungeon hall: pillars, arch, torches. Colours set the mood. */
export const Hall: React.FC<{ t: number; wall: string; dark: string; floor: string; warm?: string; floorY?: number; lit?: number }> = ({ t, wall, dark, floor, warm = "#ff9c42", floorY = 1330, lit = 1 }) => (
  <>
    <Layer d={0.35}><Grad stops={[[0.3, dark], [0.62, wall], [0.72, wall]]} />
      {[0, 1, 2, 3].map((i) => <g key={i}><path d={`M${-170 + i * 390},${floorY + 80} V520 Q${20 + i * 390 - 0},250 ${190 + i * 390},520 V${floorY + 80}Z`} fill={shade(hx(wall), hx(dark), 0.55)} stroke={INK} strokeWidth={8} opacity={0.9} /></g>)}
    </Layer>
    <Layer d={0.6}>{[-1, 0, 1, 2].map((i) => { const x = 60 + i * 480; return <g key={i}><rect x={x - 62} y={-400} width={124} height={floorY + 440} fill={shade(hx(wall), hx(dark), 0.25)} {...st} /><rect x={x - 62} y={-400} width={34} height={floorY + 440} fill="#fff" opacity={0.07} />{[0, 1, 2, 3, 4, 5].map((j) => <path key={j} d={`M${x - 58},${120 + j * 210} h116`} stroke={INK} strokeWidth={5} opacity={0.45} />)}<rect x={x - 86} y={floorY - 10} width={172} height={60} fill={shade(hx(wall), hx(dark), 0.1)} {...st} />
      <path d={`M${x - 20},800 h40 l-8,64 h-24Z`} fill="#4c3526" {...st} strokeWidth={7} />{lit > 0 ? <><path d={`M${x - 26},800 q${-14 + 8 * Math.sin(t * 11 + i)},-52 ${26 + 10 * Math.sin(t * 9 + i)},${-104 - 14 * Math.sin(t * 13 + i)} q42,54 26,104Z`} fill={warm} stroke={INK} strokeWidth={6} opacity={lit} /><Glow x={x} y={760} r={330 + 20 * Math.sin(t * 12 + i * 2)} c={warm} o={0.55 * lit} /></> : null}</g>; })}</Layer>
    <Layer d={1}><Grad y={floorY} h={1400} stops={[[0, floor], [0.4, dark]]} /><path d={`M-1200,${floorY} H2400`} stroke={INK} strokeWidth={10} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${540 + (i - 6) * 190},${floorY} L${540 + (i - 6) * 520},${floorY + 700}`} stroke={INK} strokeWidth={5} opacity={0.35} />)}{[90, 220, 400].map((y) => <path key={y} d={`M-1200,${floorY + y} H2400`} stroke={INK} strokeWidth={5} opacity={0.3} />)}</Layer>
  </>
);
const hx = (c: string) => c;

/** The one eyed boss lying dead: a hill with old weapons stuck in it. eye 0..1 */
export const Beast: React.FC<{ eye: number; t: number; look?: number; rise?: number }> = ({ eye, t, look = 0, rise = 0 }) => {
  const id = React.useId().replace(/:/g, "");
  const wp = [[-470, -420, -24], [-330, -560, -12], [-150, -640, -5], [330, -590, 14], [470, -450, 26], [100, -660, 6]];
  return <g transform={`translate(0,${-rise * 60}) scale(${1 + rise * 0.03})`}>
    {wp.map(([x, y, a], i) => <g key={i} transform={`translate(${x},${y + 90}) rotate(${a})`}>{i % 2 ? <><path d="M0,40 V-190" stroke={INK} strokeWidth={26} /><path d="M0,40 V-190" stroke="#8a6440" strokeWidth={11} /><path d="M-24,-180 L0,-270 L24,-180Z" fill="#a9b3c6" {...st} /></> : <><path d="M-15,40 V-110 H15 V40Z" fill="#a9b3c6" {...st} /><path d="M-50,-110 H50 V-134 H-50Z" fill="#8a6440" {...st} /><path d="M-11,-134 V-200 H11 V-134Z" fill="#5a3f2a" {...st} /></>}</g>)}
    {[-1, 1].map((q) => <path key={q} d={`M${q * 420},-470 Q${q * 640},-560 ${q * 600},-860 Q${q * 800},-560 ${q * 610},-330Z`} fill="#e2d3b0" {...st} strokeWidth={13} />)}
    <path d="M-820,60 Q-800,-300 -560,-420 Q-380,-590 -120,-610 Q180,-640 380,-540 Q640,-420 740,-200 Q800,-60 830,60Z" fill="#4a2c55" {...st} strokeWidth={15} />
    <path d="M-560,-420 Q-380,-590 -120,-610 Q180,-640 380,-540 Q160,-560 -100,-510 Q-380,-470 -560,-420Z" fill="#7a4a80" opacity={0.75} />
    {[[-600, -170], [-520, -60], [560, -200], [470, -70], [640, -80]].map(([x, y], i) => <path key={i} d={`M${x},${y} q34,-32 68,0`} stroke={INK} strokeWidth={9} fill="none" opacity={0.6} />)}
    {/* eye */}
    <defs><clipPath id={id}><path d={`M-230,-300 Q0,${-300 - 235 * eye} 230,-300 Q0,${-300 + 215 * eye} -230,-300Z`} /></clipPath></defs>
    {eye > 0.02 ? <><Glow x={0} y={-300} r={620} c="#ffd23a" o={0.75 * eye} /><g clipPath={`url(#${id})`}><rect x={-260} y={-560} width={520} height={520} fill="#ffe98a" /><circle cx={look * 90} cy={-300} r={118} fill="#ff8a1f" stroke={INK} strokeWidth={9} /><ellipse cx={look * 90} cy={-300} rx={30 + 8 * Math.sin(t * 7)} ry={104} fill={INK} /><circle cx={look * 90 - 40} cy={-350} r={20} fill="#fff" /></g></> : null}
    <path d={`M-230,-300 Q0,${-300 - 235 * eye} 230,-300 Q0,${-300 + 215 * eye} -230,-300Z`} fill="none" {...st} strokeWidth={17} />
    {eye < 0.05 ? <path d="M-110,-400 L110,-200 M110,-400 L-110,-200" fill="none" stroke="#f2e6c8" strokeWidth={34} strokeLinecap="round" /> : null}
    <path d={`M-300,${-300 - 70 * eye} Q0,${-330 - 300 * eye} 300,${-300 - 70 * eye}`} fill="none" {...st} strokeWidth={13} opacity={0.7} />
    <path d="M-560,-10 Q0,-110 560,-10 Q0,90 -560,-10Z" fill="#1d0c26" {...st} strokeWidth={14} />{[-390, -270, -150, -30, 90, 210, 330].map((x, i) => <path key={i} d={`M${x - 42},${-52 + Math.abs(x) * 0.1} l${42},${i % 2 ? 78 : 58} l42,${-58 - (i % 2 ? 20 : 0)}Z`} fill="#f2e6c8" {...st} strokeWidth={7} />)}
    {[-1, 1].map((q) => <path key={q} d={`M${q * 34},-150 q${q * 34},-24 ${q * 52},14`} {...st} strokeWidth={14} fill="none" />)}
    <path d={`M60,10 Q50,${130 - 50 * eye} 130,${190 - 90 * eye} Q250,${220 - 90 * eye} 260,${110 - 60 * eye} Q250,40 240,4Z`} fill="#d3506a" {...st} strokeWidth={12} /><path d={`M150,20 Q150,90 180,${130 - 50 * eye}`} stroke={INK} strokeWidth={8} fill="none" opacity={0.5} />
  </g>;
};
/** Stone slab door. shut 0..1 */
export const SlabDoor: React.FC<{ shut: number; w?: number; h?: number; light?: string }> = ({ shut, w = 420, h = 720, light = "#ffe7a8" }) => (
  <g><path d={`M${-w / 2 - 70},0 V${-h * 0.8} Q0,${-h * 1.28} ${w / 2 + 70},${-h * 0.8} V0Z`} fill="#4b4468" {...st} strokeWidth={12} />
    <path d={`M${-w / 2},0 V${-h * 0.8} Q0,${-h * 1.12} ${w / 2},${-h * 0.8} V0Z`} fill={light} {...st} />
    <path d={`M${-w / 2 + 6},${-h + 6} H${w / 2 - 6} V${-h + h * shut} H${-w / 2 + 6}Z`} fill="#77708f" {...st} strokeWidth={12} />
    {shut > 0.1 ? <><path d={`M${-w / 2 + 40},${-h + h * shut - 34} H${w / 2 - 40}`} stroke={INK} strokeWidth={8} opacity={0.5} /><path d={`M${-w / 2 + 6},${-h + h * shut} H${w / 2 - 6}`} stroke="#fff3c8" strokeWidth={7} /></> : null}
    <path d={`M${-w / 2 - 70},${-h * 0.8} Q0,${-h * 1.28} ${w / 2 + 70},${-h * 0.8} L${w / 2},${-h * 0.8} Q0,${-h * 1.12} ${-w / 2},${-h * 0.8}Z`} fill="#5b5479" {...st} strokeWidth={12} /></g>
);
export const Sandwich: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M-66,24 Q-70,-54 0,-56 Q70,-54 66,24Z" fill="#d9954a" {...st} strokeWidth={8} /><path d="M-72,8 q18,24 36,4 q18,22 36,2 q18,22 36,0 q18,18 34,-4" fill="none" stroke={INK} strokeWidth={24} strokeLinejoin="round" /><path d="M-72,8 q18,24 36,4 q18,22 36,2 q18,22 36,0 q18,18 34,-4" fill="none" stroke="#79c95a" strokeWidth={12} strokeLinejoin="round" /></g>;
export { INK, st, ez, mix };
