import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { FIGHTER, KANE, MILO, THEO, VILLAGERS } from "../cast/cast";
import { Glow } from "../kit/Atmos";
import { Goat } from "../kit/Goat";
import { Thrum } from "../kit/Monsters";
import { PropArt } from "../kit/Props";
import { STAND, Stick, StickDefs, type Look } from "../kit/Stick";
import { StaffDoor } from "../sets/Features";
import { BackEnd } from "../sets/Staff";
import { C, FONT } from "../kit/style";

/** Thumbnails for Short 1, 1080 x 1920. Render with --scale=2 for YouTube's recommended 2160 x 3840. */
const W = 1080;
const H = 1920;
const YELLOW = "#ffe03d";
const EASY: Look = { ...MILO, mouth: undefined, brows: undefined, skin: C.skin };

const Word: React.FC<{ x: number; y: number; size: number; rot?: number; fill?: string; children: string }> = ({ x, y, size, rot = 0, fill = YELLOW, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} fontFamily={FONT.title} fontSize={size} textAnchor="middle" letterSpacing={size * 0.02}>
    <text y={size * 0.05} fill={C.ink} stroke={C.ink} strokeWidth={size * 0.24} strokeLinejoin="round">{children}</text>
    <text fill={fill}>{children}</text>
  </g>
);

/** Milo, terrified: the show's rig with wide white eyes and a screaming mouth on top. (hx, hy) = head centre. */
const Scared: React.FC<{ hx: number; hy: number; s: number; rot?: number; look?: [number, number]; armF?: [number, number]; armB?: [number, number] }> = ({ hx, hy, s, rot = 0, look = [0.2, 0.5], armF = [1.75, 0.75], armB = [-1.75, -0.75] }) => {
  const r = 68 * 1.6 * s;
  const e = (k: number) => hx + r * 0.14 + k * r * 0.34;
  return (
    <g transform={`rotate(${rot} ${hx} ${hy})`}>
      <Stick x={hx} floor={0} hip={[hx, hy + s * (190 + 18 + 68 * 1.6)]} scale={s} look={EASY} pose={{ ...STAND, armF, armB, legF: [0.7, 1.1], legB: [-0.7, 0.3] }} lookAt={0.45} />
      <ellipse cx={hx + r * 0.12} cy={hy + r * 0.12} rx={r * 0.62} ry={r * 0.3} fill={C.skin} />
      {[-1, 1].map((k) => (
        <g key={k}>
          <ellipse cx={e(k)} cy={hy + r * 0.02} rx={r * 0.28} ry={r * 0.33} fill="#fff" stroke={C.ink} strokeWidth={7 * s} />
          <circle cx={e(k) + look[0] * r * 0.2} cy={hy + r * (0.02 + look[1] * 0.3)} r={r * 0.095} fill={C.ink} />
        </g>
      ))}
      <path d={`M${hx - r * 0.12},${hy + r * 0.72} Q${hx - r * 0.12},${hy + r * 0.42} ${hx + r * 0.14},${hy + r * 0.42} Q${hx + r * 0.4},${hy + r * 0.42} ${hx + r * 0.4},${hy + r * 0.72} Q${hx + r * 0.14},${hy + r * 0.92} ${hx - r * 0.12},${hy + r * 0.72}Z`} fill="#5b1526" stroke={C.ink} strokeWidth={7 * s} strokeLinejoin="round" />
      <path d={`M${hx + r * 0.02},${hy + r * 0.76} q${r * 0.12},${-r * 0.12} ${r * 0.25},0 q${-r * 0.12},${r * 0.09} ${-r * 0.25},0Z`} fill="#e8606a" />
    </g>
  );
};

const teeth = (y: number, dir: 1 | -1, n: number, len: number) => Array.from({ length: n }, (_, i) => {
  const w = W / (n - 1);
  const x = i * w;
  const edge = y + dir * -90 * Math.sin((Math.max(0, Math.min(W, x)) / W) * Math.PI);
  const l = len * (i % 2 ? 0.72 : 1);
  return <path key={i} d={`M${x - w * 0.46},${edge - dir * 30} L${x + w * 0.04},${edge + dir * l} L${x + w * 0.46},${edge - dir * 30}Z`} fill="#fff3d6" stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />;
});

/** A: the view out of the monster's mouth as Milo drops in. */
export const A: React.FC<{ words?: string }> = ({ words = "WHY ME?" }) => (
  <AbsoluteFill style={{ background: "#2a0710" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
      <StickDefs />
      <defs>
        <radialGradient id="throat" cx="0.5" cy="0.5" r="0.62"><stop offset="0" stopColor="#ffb03a" /><stop offset="0.45" stopColor="#ee4a2b" /><stop offset="1" stopColor="#7d1022" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#throat)" />
      {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; const c = (d: number, o: number) => `${540 + Math.cos(a + o) * d},${1010 + Math.sin(a + o) * d}`; return <path key={i} d={`M${c(420, 0)} L${c(1500, -0.05)} L${c(1500, 0.05)}Z`} fill="#ffd36a" opacity={0.28} />; })}
      <path d={`M-20,-20 H1100 V330 Q540,150 -20,330Z`} fill="#3a0b18" stroke={C.ink} strokeWidth={14} />
      {teeth(320, 1, 6, 270)}
      <Scared hx={540} hy={960} s={2.55} rot={-12} />
      <path d="M-20,1940 V1610 Q540,1790 1100,1610 V1940Z" fill="#3a0b18" stroke={C.ink} strokeWidth={14} />
      {teeth(1640, -1, 6, 260)}
      <Word x={540} y={545} size={270} rot={-5}>{words}</Word>
    </svg>
  </AbsoluteFill>
);

const Burst: React.FC<{ x: number; y: number; color: string; r0?: number; o?: number }> = ({ x, y, color, r0 = 420, o = 0.28 }) => (
  <g>{Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; const c = (d: number, k: number) => `${x + Math.cos(a + k) * d},${y + Math.sin(a + k) * d}`; return <path key={i} d={`M${c(r0, 0)} L${c(2200, -0.05)} L${c(2200, 0.05)}Z`} fill={color} opacity={o} />; })}</g>
);
const Frame: React.FC<{ w?: number; h?: number; id: string; stops: [number, string][]; radial?: boolean; children: React.ReactNode }> = ({ w = W, h = H, id, stops, radial, children }) => {
  const st = stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />);
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%">
        <StickDefs />
        <defs>{radial ? <radialGradient id={id} cx="0.5" cy="0.55" r="0.7">{st}</radialGradient> : <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">{st}</linearGradient>}</defs>
        <rect width={w} height={h} fill={`url(#${id})`} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** Short 1: the captain shoves him off the edge, very politely, with the monster waiting underneath. */
export const Short1: React.FC = () => (
  <Frame id="s1" stops={[[0, "#7be0d2"], [0.45, "#3f5f9a"], [0.75, "#5b1c4a"], [1, "#e2402f"]]}>
    <Glow id="bg" x={620} y={1600} r={900} color="#ff5a3a" strength={0.9} />
    <Thrum x={620} floor={2360} scale={1.75} frame={2} jaw={1.5} />
    <path d="M-20,1000 H360 L410,1055 L330,1130 L350,1250 L240,1400 L250,1600 L150,1940 H-20Z" fill="#3a3052" stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />
    <path d="M-20,1000 H360 L410,1055 L-20,1070Z" fill="#6b5a7e" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
    <Stick x={215} floor={995} scale={1} look={{ ...KANE, mouth: "smile", brows: 0 }} pose={{ ...STAND, armF: [1.4, 0.05], armB: [1.25, 0.05], lean: 0.2 }} lookAt={0.6} />
    <Scared hx={770} hy={800} s={1.45} rot={24} look={[-0.2, 0.7]} />
    <Word x={540} y={330} size={290} rot={-3}>WHY ME?</Word>
  </Frame>
);

/** Short 2: the door that only janitors can see. */
export const Short2: React.FC = () => (
  <Frame id="s2" stops={[[0, "#0d1f24"], [1, "#17343a"]]}>
    <rect width={W} height={H} fill="#2f5b60" />
    {[640, 1010, 1380].map((y) => <path key={y} d={`M0,${y} H${W}`} stroke="#254a4f" strokeWidth={10} />)}
    <rect y={1720} width={W} height={200} fill="#1b3438" stroke={C.ink} strokeWidth={12} />
    <StaffDoor x={760} floor={1720} s={1.42} frame={16} />
    <Scared hx={270} hy={960} s={1.6} rot={-10} look={[0.9, 0.5]} />
    <Goat x={350} floor={1800} scale={2.9} brow={-0.2} />
    <g stroke={C.ink} strokeLinecap="round"><path d="M480,1560 L640,1440" strokeWidth={64} /><path d="M480,1560 L640,1440" stroke="#ece7dc" strokeWidth={34} /><path d="M628,1449 L652,1431" strokeWidth={60} stroke="#3a2f28" /></g>
    <path d="M690,1340 l30,-70 M730,1400 l80,-34 M735,1460 l84,16" stroke={YELLOW} strokeWidth={24} strokeLinecap="round" />
    <Word x={540} y={290} size={210} rot={-3}>{"DON'T"}</Word>
    <Word x={540} y={500} size={210} rot={-3}>KNOCK BACK</Word>
  </Frame>
);

/** Short 3: Nibs, mid sword. */
export const Short3: React.FC = () => (
  <Frame id="s3" radial stops={[[0, "#7ff0dc"], [0.55, "#22a596"], [1, "#0c4a50"]]}>
    <Burst x={540} y={1080} color="#fff" r0={560} o={0.2} />
    <defs><clipPath id="bitten"><path d="M-80,-196 L-22,-196 L-10,-170 L4,-198 L16,-174 L80,-196 V90 H-80Z" /></clipPath></defs>
    <Goat x={330} floor={1720} scale={4.1} mouthOpen={1.3} brow={-0.4} mouthful={<g transform="translate(-6,6) rotate(8) scale(0.6)"><g clipPath="url(#bitten)" transform="translate(0,140)"><PropArt kind="sword" /></g></g>} />
    <g transform="translate(930,820) rotate(38) scale(2.4)"><path d="M-17,60 L-10,36 L2,58 L17,40 L17,-40 L0,-80 L-17,-40Z" fill="#dfe6ec" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" /></g>
    {[[990, 1060, 20], [760, 800, -30]].map(([x, y, a], i) => <path key={i} d="M-34,-16 L44,0 L-22,24Z" transform={`translate(${x},${y}) rotate(${a}) scale(1.5)`} fill="#dfe6ea" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />)}
    <Word x={540} y={440} size={330} rot={-6}>CRUNCH</Word>
  </Frame>
);

/** Short 4: the sign was right there. */
export const Short4: React.FC = () => (
  <Frame id="s4" stops={[[0, "#5a7bd6"], [0.62, "#9ec4f5"], [0.63, "#dff1ff"], [1, "#7fb6e6"]]}>
    <path d="M40,1560 Q260,1500 520,1530 Q800,1480 1040,1570 Q1070,1650 900,1680 Q700,1760 480,1700 Q200,1740 60,1660Z" fill="#c8ecff" stroke="#fff" strokeWidth={12} />
    <path d="M200,1600 h150 M420,1650 h210 M700,1580 h120" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
    <Stick x={870} floor={1330} scale={1.05} facing={-1} look={{ ...MILO, mouth: "flat" }} pose={{ ...STAND, armF: [0.9, 0.9] }} holdF={<g transform="scale(1.3)"><PropArt kind="mop" /></g>} />
    <Stick x={0} floor={0} hip={[560, 1330]} scale={1.45} rot={-62} look={{ ...FIGHTER, mouth: "shock", brows: 1 }} pose={{ ...STAND, armF: [2.0, 0.4], armB: [-1.5, -0.5], legF: [1.1, 0.1], legB: [0.1, 0.2] }} lookAt={0.4} />
    <path d="M660,1600 q80,-10 150,-70 M620,1640 q130,0 230,-80" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
    <g transform="translate(180,1430) scale(1.45)"><PropArt kind="caution_sign" /></g>
    <Word x={540} y={320} size={240} rot={-3}>I JUST</Word>
    <Word x={540} y={570} size={240} rot={-3}>MOPPED</Word>
  </Frame>
);

/** Episode 1, part 1 (wide): dropping into the mouth. Bottom right is left empty for YouTube's time stamp. */
const jawTeeth = (y: number, dir: 1 | -1) => Array.from({ length: 9 }, (_, i) => { const x = i * 160; const e = y - dir * 60 * Math.sin((x / 1280) * Math.PI); return <path key={i} d={`M${x - 74},${e - dir * 26} L${x + 6},${e + dir * (i % 2 ? 105 : 150)} L${x + 74},${e - dir * 26}Z`} fill="#fff3d6" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />; });
export const Ep1Part1: React.FC<{ X: number; F: 1 | -1; S: number }> = ({ X, F, S }) => (
  <Frame w={1280} h={720} id="e1" radial stops={[[0, "#ffb03a"], [0.45, "#ee4a2b"], [1, "#5a0d22"]]}>
    <Glow id="e1g" x={870} y={420} r={560} color="#ffb03a" strength={0.8} />
    <Thrum x={X} floor={1200} scale={1.62} facing={F} swipe={S} frame={2} jaw={1.35} />
    <g transform="translate(88,585) rotate(176) scale(1.2)"><PropArt kind="mop" /></g>
    <Scared hx={290} hy={505} s={1.35} rot={-8} look={[1, 0.15]} />
    <Word x={325} y={262} size={235} rot={-4}>BAIT</Word>
  </Frame>
);

/** Part 1 with a game style tagline. big + small = the tagline. */
export const Tag: React.FC<{ big: string; small: string; bs: number; ss: number }> = ({ big, small, bs, ss }) => (
  <Frame w={1280} h={720} id="tg" radial stops={[[0, "#ffb03a"], [0.45, "#ee4a2b"], [1, "#5a0d22"]]}>
    <Thrum x={940} floor={1035} scale={1.3} facing={1} swipe={0} frame={2} jaw={1.35} />
    <path d="M-20,740 V668 Q300,640 700,672 V740Z" fill="#3a2340" stroke={C.ink} strokeWidth={9} />
    <g transform="translate(660,520) scale(0.78)"><PropArt kind="caution_sign" /></g>
    <g transform="translate(95,560) scale(1)"><PropArt kind="bucket" /></g>
    <Glow id="mopg" x={625} y={420} r={170} color="#5ff5e0" strength={1} />
    <g transform="translate(472,630) rotate(-144) scale(1.15)"><PropArt kind="mop" /></g>
    <Scared hx={290} hy={530} s={0.98} rot={-4} look={[1, 0]} armF={[1.25, 0.95]} armB={[-1.75, -0.75]} />
    <Word x={345} y={225} size={bs} rot={-3}>{big}</Word>
    <Word x={355} y={365} size={ss} rot={-3} fill="#fff">{small}</Word>
  </Frame>
);

/** Part 1, second set, option X: the goat who ate some of the monster. */
export const GoatSet: React.FC = () => (
  <Frame w={1280} h={720} id="gs" radial stops={[[0, "#a6fff0"], [0.5, "#27b3a2"], [1, "#0b4650"]]}>
    <Burst x={800} y={440} color="#fff" r0={330} o={0.18} />
    <path d="M-20,740 V640 H1300 V740Z" fill="#14383d" stroke={C.ink} strokeWidth={9} />
    <defs><clipPath id="stump"><path d="M-420,-300 H-92 L-60,-120 L-104,-60 L-62,0 L-104,56 L-66,120 L-92,300 H-420Z" /></clipPath></defs>
    <Scared hx={215} hy={500} s={1.1} rot={-5} look={[1, 0]} />
    <Goat x={720} floor={668} scale={2.75} mouthOpen={1.2} brow={-0.35} />
    <g transform="translate(985,392) rotate(8) scale(-1.15,1.15)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round"><g transform="translate(75,0)"><g clipPath="url(#stump)"><PropArt kind="claw" /></g></g></g>
    <Word x={430} y={150} size={120} rot={-3} fill="#fff">CAUSE:</Word>
    <Word x={470} y={318} size={190} rot={-3}>GOAT</Word>
  </Frame>
);

/** Part 1, second set, option Y: the staff hallway, a new time card with his name on it, and somebody else's mop bucket. */
export const HallSet: React.FC = () => (
  <Frame w={1280} h={720} id="hs" stops={[[0, "#0d2226"], [1, "#07161a"]]}>
    {[0, 1, 2, 3].map((k) => { const m = [0, 0.42, 0.66, 0.82][k]; const x0 = 930 * m; const x1 = 1280 - 350 * m; const y0 = 300 * m; const y1 = 720 - 330 * m; return <path key={k} d={`M${x0},${y0} H${x1} V${y1} H${x0}Z`} fill={["#1f4a4f", "#17393e", "#0f282c", "#050d10"][k]} stroke={C.ink} strokeWidth={9} />; })}
    <path d="M0,0 L763,246 M1280,0 L993,246 M0,720 L763,449 M1280,720 L993,449" stroke={C.ink} strokeWidth={9} />
    <path d="M430,560 L763,449 H993 L1130,565 Q800,640 430,560Z" fill="#5fe3d0" opacity={0.22} />
    <Glow id="hg" x={880} y={360} r={400} color="#5fe3d0" strength={0.95} />
    {/* whoever is mopping: only a shape */}
    <g opacity={0.96}><Stick x={905} floor={590} scale={0.6} look={{ ...MILO, body: "#04090b", limbs: "#04090b", legs: "#04090b", outfit: "#04090b", coverall: undefined, skin: "#04090b", workCap: undefined, hood: "#04090b", gloves: "#04090b", boots: "#04090b", shortHair: undefined, mouth: undefined, brows: undefined }} pose={{ ...STAND, armF: [0.7, 0.5] }} holdF={<PropArt kind="mop" />} /></g>
    <circle cx={895} cy={248} r={9} fill={YELLOW} /><circle cx={928} cy={248} r={9} fill={YELLOW} />
    <g transform="translate(760,505) scale(0.6)"><PropArt kind="bucket" /></g>
    {/* the time card */}
    <Scared hx={235} hy={420} s={1.25} rot={-5} look={[1, -0.1]} armF={[1.0, 0.75]} armB={[-1.75, -0.75]} />
    <g transform="translate(500,560) rotate(8) scale(0.5)">
      <rect x={-190} y={-230} width={380} height={500} rx={14} fill="#fff6e0" stroke={C.ink} strokeWidth={12} />
      <rect x={-190} y={-230} width={380} height={86} rx={14} fill="#c43a3a" stroke={C.ink} strokeWidth={12} />
      <text y={-166} textAnchor="middle" fontFamily={FONT.title} fontSize={58} fill="#fff" letterSpacing={3}>TIME CARD</text>
      <text y={10} textAnchor="middle" fontFamily={FONT.title} fontSize={150} fill={C.ink}>MILO</text>
      {[70, 130, 190].map((y) => <g key={y}><path d={`M-150,${y} H150`} stroke="#9aa3ab" strokeWidth={8} /></g>)}
    </g>
    <Word x={825} y={128} size={112} rot={-1}>{"WHERE'D THEY GO?"}</Word>
  </Frame>
);

/** Third set, option P: the captain picks him. */
export const PickSet: React.FC = () => (
  <Frame w={1280} h={720} id="ps" stops={[[0, "#2b1f47"], [1, "#4a2f6b"]]}>
    <path d="M540,-20 H740 L960,660 H320Z" fill="#ffe9a0" opacity={0.5} />
    <rect y={640} x={-20} width={1320} height={100} fill="#1d1430" stroke={C.ink} strokeWidth={9} />
    <ellipse cx={640} cy={668} rx={320} ry={34} fill="#ffe9a0" opacity={0.6} />
    <Stick x={100} floor={672} scale={0.66} facing={1} look={{ ...VILLAGERS[3], mouth: "open", brows: 1 }} pose={{ ...STAND, armF: [1.45, 0.05] }} lookAt={0.9} />
    <Stick x={270} floor={705} scale={0.66} facing={1} look={{ ...VILLAGERS[2], mouth: "frown", brows: 1 }} pose={{ ...STAND, armF: [1.4, 0.05] }} lookAt={0.9} />
    <Stick x={1110} floor={735} scale={1.02} facing={-1} look={{ ...KANE, mouth: "smile", brows: 0 }} pose={{ ...STAND, armF: [1.42, 0.02], armB: [-0.2, 0.2] }} lookAt={0.7} />
    <g transform="translate(552,650) rotate(178) scale(1)"><PropArt kind="mop" /></g>
    <Scared hx={665} hy={470} s={0.98} look={[0.6, -0.3]} armF={[0.5, 0.6]} armB={[-1.0, -0.5]} />
    <Word x={480} y={190} size={190} rot={-3}>PICK ONE</Word>
  </Frame>
);

/** Third set, option Q: his brother is waiting with dinner. Milo is not coming home. */
export const DinnerSet: React.FC = () => (
  <Frame w={1280} h={720} id="ds" stops={[[0, "#ffd98a"], [1, "#f0a55a"]]}>
    <rect x={30} y={265} width={150} height={170} fill="#24365e" stroke={C.ink} strokeWidth={9} />
    <path d="M105,265 V435 M30,350 H180" stroke={C.ink} strokeWidth={7} />
    <circle cx={150} cy={298} r={14} fill="#fff3c4" />
    <Stick x={345} floor={985} scale={1.0} look={{ ...THEO, mouth: "frown", brows: 1 }} pose={{ ...STAND, armF: [0.5, 1.2], armB: [-0.4, -0.6] }} lookAt={0.8} />
    <rect x={-20} y={590} width={760} height={150} fill="#8a5a3a" stroke={C.ink} strokeWidth={10} />
    {[150, 520].map((x, k) => <g key={x} stroke={C.ink} strokeWidth={8}><ellipse cx={x} cy={608} rx={105} ry={24} fill="#fff" /><g transform={`translate(${x},592)`}><path d="M-62,8 Q-74,-30 -30,-34 Q-8,-62 22,-40 Q66,-38 60,8Z" fill="#fff6e0" /><path d="M-34,-8 Q-44,-62 6,-68 Q48,-66 44,-28 Q30,2 -34,-8Z" fill="#b5622c" /><path d="M40,-44 L78,-74" strokeWidth={22} strokeLinecap="round" /><path d="M40,-44 L78,-74" stroke="#fff6e0" strokeWidth={9} strokeLinecap="round" /><circle cx={-50} cy={2} r={11} fill="#6cb33f" strokeWidth={6} /><circle cx={-28} cy={8} r={11} fill="#6cb33f" strokeWidth={6} /></g></g>)}
    <defs><clipPath id="cut"><path d="M770,-20 H1300 V740 H610Z" /></clipPath><linearGradient id="dk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1a0d26" /><stop offset="1" stopColor="#b3312c" /></linearGradient></defs>
    <g clipPath="url(#cut)">
      <rect x={600} y={-20} width={700} height={760} fill="url(#dk)" />
      <Glow id="dg" x={980} y={620} r={400} color="#ff5a3a" strength={0.8} />
      <Scared hx={900} hy={520} s={1.15} rot={-4} look={[0.5, -0.9]} />
      <g transform="translate(1130,215) rotate(-38) scale(0.92)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round"><PropArt kind="claw" /></g>
    </g>
    <path d="M770,-20 L610,740" stroke="#fff" strokeWidth={16} />
    <Word x={365} y={112} size={100} rot={-2} fill="#fff">LATE FOR</Word>
    <Word x={365} y={228} size={125} rot={-2}>DINNER</Word>
  </Frame>
);

/** Third set, round 2, option M: the mop wipes the monster's claw out of existence. */
const Spark: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <path d="M0,-40 Q5,-5 40,0 Q5,5 0,40 Q-5,5 -40,0 Q-5,-5 0,-40Z" transform={`translate(${x},${y}) scale(${s})`} fill="#fff" stroke={C.ink} strokeWidth={6 / s} strokeLinejoin="round" />;
export const MopSet: React.FC = () => (
  <Frame w={1280} h={720} id="ms" radial stops={[[0, "#c9fff4"], [0.45, "#2fb9a8"], [1, "#0b3f4a"]]}>
    <Burst x={760} y={430} color="#fff" r0={260} o={0.22} />
    <path d="M-20,740 V655 H1300 V740Z" fill="#14383d" stroke={C.ink} strokeWidth={9} />
    <defs><mask id="wiped"><rect x={-200} y={-200} width={1700} height={1200} fill="#fff" /><path d="M690,700 Q985,630 1010,200" fill="none" stroke="#000" strokeWidth={175} strokeLinecap="round" /></mask></defs>
    <g mask="url(#wiped)"><g transform="translate(1010,455) rotate(-12) scale(1.5)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round"><PropArt kind="claw" /></g></g>
    <path d="M735,665 Q960,600 990,235" fill="none" stroke="#eafffb" strokeWidth={120} strokeLinecap="round" opacity={0.45} />
    <path d="M770,655 Q965,580 985,270" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" opacity={0.9} />
    <Glow id="mg" x={625} y={400} r={170} color="#fff" strength={0.9} />
    <g transform="translate(440,650) rotate(-142) scale(1.25)"><PropArt kind="mop" /></g>
    <Scared hx={230} hy={515} s={1.08} rot={-5} look={[1, 0]} armF={[1.25, 0.8]} armB={[-1.75, -0.75]} />
    <Spark x={925} y={560} s={1.2} /><Spark x={1035} y={345} s={0.95} /><Spark x={800} y={655} s={0.7} />
    <Word x={395} y={155} size={140} rot={-3}>KILLS 99.9%</Word>
    <Word x={400} y={280} size={108} rot={-3} fill="#fff">OF MONSTERS</Word>
  </Frame>
);

/** Third set, round 2, option L: he checked. It's legal. */
export const LegalSet: React.FC = () => (
  <Frame w={1280} h={720} id="ls" stops={[[0, "#3b2a63"], [0.55, "#7a2a5a"], [1, "#ff5a35"]]}>
    <Glow id="lg" x={880} y={600} r={560} color="#ffb03a" strength={0.95} />
    <Thrum x={930} floor={985} scale={0.95} facing={1} swipe={0} frame={2} jaw={1.5} />
    <path d="M-20,575 H400 L425,615 L380,670 L400,740 H-20Z" fill="#2a2140" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <Stick x={225} floor={578} scale={0.82} look={{ ...KANE, mouth: "smile", brows: 0 }} pose={{ ...STAND, armF: [1.36, 0.05], armB: [-0.3, -0.3] }} lookAt={0.6} />
    <Scared hx={595} hy={395} s={0.98} rot={14} look={[0.7, 0.45]} />
    <Word x={800} y={165} size={165} rot={-2}>100% LEGAL</Word>
  </Frame>
);

/** Third set, round 2, option D: a staff door at the bottom of the monster's pit. */
export const DoorSet: React.FC = () => (
  <Frame w={1280} h={720} id="dos" stops={[[0, "#0d0a1c"], [1, "#33214a"]]}>
    <path d="M-20,-20 H1300 V640 L1180,560 L1120,200 L960,60 L640,110 L420,40 L200,150 L90,420 L-20,560Z" fill="#241a38" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-20,740 V640 H1300 V740Z" fill="#17102a" stroke={C.ink} strokeWidth={9} />
    <Glow id="dog" x={770} y={430} r={360} color="#fff0a8" strength={0.95} />
    <StaffDoor x={800} floor={645} s={0.77} frame={16} />
    <g transform="translate(800,150)"><rect x={-108} y={-72} width={216} height={150} fill="#fff6e0" stroke={C.ink} strokeWidth={8} /><text y={-6} textAnchor="middle" fontFamily={FONT.title} fontSize={66} fill="#c4262f">STAFF</text><text y={62} textAnchor="middle" fontFamily={FONT.title} fontSize={66} fill={C.ink}>ONLY</text></g>
    {[[545, 690], [980, 700], [1090, 680], [440, 705]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) rotate(${i % 2 ? -70 : 6}) scale(0.62)`}><PropArt kind="boot" /></g>)}
    <Scared hx={270} hy={515} s={1.05} rot={-5} look={[1, 0]} />
    <g transform="translate(1185,265) rotate(-28) scale(0.9)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round"><PropArt kind="claw" /></g>
    <Word x={330} y={145} size={130} rot={-3} fill="#fff">WHO USES</Word>
    <Word x={330} y={300} size={165} rot={-3}>THIS?</Word>
  </Frame>
);

/** The four Shorts cut from Episode 1 (1080 x 1920). */
export const Clip1: React.FC = () => (
  <Frame id="c1" stops={[[0, "#3b2a63"], [0.5, "#7a2a5a"], [1, "#ff5a35"]]}>
    <Glow id="c1g" x={600} y={1500} r={900} color="#ffb03a" strength={0.9} />
    <Thrum x={600} floor={2330} scale={1.6} facing={1} swipe={0} frame={2} jaw={1.5} />
    <path d="M-20,1130 H350 L385,1190 L320,1260 L345,1380 L240,1500 L260,1940 H-20Z" fill="#2a2140" stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />
    <Stick x={205} floor={1132} scale={0.86} look={{ ...KANE, mouth: "smile", brows: 0 }} pose={{ ...STAND, armF: [1.36, 0.05], armB: [-0.3, -0.3] }} lookAt={0.6} />
    <Scared hx={745} hy={840} s={1.5} rot={16} look={[-0.1, 0.8]} />
    <Word x={540} y={228} size={180} rot={-3} fill="#fff">TOTALLY</Word>
    <Word x={540} y={485} size={265} rot={-3}>LEGAL</Word>
  </Frame>
);
export const Clip2: React.FC = () => (
  <Frame id="c2" stops={[[0, "#0d0a1c"], [1, "#33214a"]]}>
    <path d="M-20,1940 V1650 H1100 V1940Z" fill="#17102a" stroke={C.ink} strokeWidth={14} />
    <Glow id="c2g" x={690} y={1150} r={760} color="#fff0a8" strength={0.9} />
    <StaffDoor x={690} floor={1655} s={1.22} frame={16} />
    <g transform="translate(690,870)"><rect x={-170} y={-115} width={340} height={240} fill="#fff6e0" stroke={C.ink} strokeWidth={12} /><text y={-8} textAnchor="middle" fontFamily={FONT.title} fontSize={106} fill="#c4262f">STAFF</text><text y={102} textAnchor="middle" fontFamily={FONT.title} fontSize={106} fill={C.ink}>ONLY</text></g>
    <g transform="translate(985,1330) rotate(-20) scale(1.0)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round"><PropArt kind="claw" /></g>
    {[[420, 1790, 8], [620, 1840, -74], [880, 1800, 6], [1010, 1860, -80]].map(([x, y, a], i) => <g key={i} transform={`translate(${x},${y}) rotate(${a}) scale(1.05)`}><PropArt kind="boot" /></g>)}
    <Scared hx={270} hy={1240} s={1.5} rot={-6} look={[1, -0.6]} armF={[0.5, 1.7]} armB={[-0.5, -1.7]} />
    <Word x={540} y={262} size={200} rot={-3} fill="#fff">WHO WORKS</Word>
    <Word x={540} y={520} size={250} rot={-3}>HERE?</Word>
  </Frame>
);
export const Clip3: React.FC = () => (
  <Frame id="c3" stops={[[0, "#1f4a4f"], [1, "#0b2226"]]}>
    <Glow id="c3g" x={700} y={1080} r={760} color="#fff0a8" strength={0.55} />
    {Array.from({ length: 20 }, (_, i) => { const x = 60 + (i % 5) * 205; const y = 640 + Math.floor(i / 5) * 270; return <g key={i} transform={`translate(${x},${y})`} opacity={0.75}><rect width={165} height={225} rx={8} fill="#a89c7c" stroke={C.ink} strokeWidth={8} /><rect width={165} height={48} rx={8} fill="#6d4a45" stroke={C.ink} strokeWidth={8} /><path d="M25,95 H140 M25,135 H140 M25,175 H100" stroke="#6b6350" strokeWidth={9} /></g>; })}
    <g transform="translate(720,1080) rotate(5)">
      <rect x={-250} y={-330} width={500} height={660} rx={18} fill="#fff6e0" stroke={C.ink} strokeWidth={16} />
      <rect x={-250} y={-330} width={500} height={120} rx={18} fill="#d3262f" stroke={C.ink} strokeWidth={16} />
      <text y={-242} textAnchor="middle" fontFamily={FONT.title} fontSize={84} fill="#fff" letterSpacing={4}>TIME CARD</text>
      <text y={40} textAnchor="middle" fontFamily={FONT.title} fontSize={230} fill={C.ink}>MILO</text>
      <path d="M-190,130 H190 M-190,200 H190 M-190,270 H60" stroke="#9aa3ab" strokeWidth={12} />
    </g>
    <Scared hx={280} hy={1480} s={1.6} rot={-5} look={[0.9, -0.8]} armF={[0.5, 1.7]} armB={[-0.5, -1.7]} />
    <Word x={540} y={280} size={215} rot={-3} fill="#fff">WHY IS MY</Word>
    <Word x={540} y={515} size={198} rot={-3}>NAME HERE?</Word>
  </Frame>
);
export const Clip4: React.FC = () => (
  <Frame id="c4" stops={[[0, "#0d2226"], [1, "#07161a"]]}>
    {[0, 1, 2, 3].map((k) => { const m = [0, 0.4, 0.64, 0.8][k]; return <path key={k} d={`M${620 * m},${1000 * m} H${1080 - 460 * m} V${1920 - 720 * m} H${620 * m}Z`} fill={["#1f4a4f", "#17393e", "#0f282c", "#050d10"][k]} stroke={C.ink} strokeWidth={12} />; })}
    <Glow id="c4g" x={690} y={1020} r={620} color="#5fe3d0" strength={0.95} />
    <g transform="translate(940,1640) scale(1.4)"><PropArt kind="bucket" /></g>
    <Stick x={700} floor={1640} scale={1.4} look={{ ...MILO, body: "#04090b", limbs: "#04090b", legs: "#04090b", outfit: "#04090b", coverall: undefined, skin: "#04090b", workCap: undefined, hood: "#04090b", gloves: "#04090b", boots: "#04090b", shortHair: undefined, mouth: undefined, brows: undefined }} pose={{ ...STAND, armF: [0.7, 0.5] }} holdF={<PropArt kind="mop" />} />
    <circle cx={677} cy={845} r={21} fill={YELLOW} /><circle cx={754} cy={845} r={21} fill={YELLOW} />
    <Scared hx={255} hy={1610} s={1.4} rot={-5} look={[0.8, -0.8]} armF={[0.3, 0.2]} armB={[-0.3, -0.2]} />
    <Word x={540} y={245} size={200} rot={-3} fill="#fff">{"THAT'S MY"}</Word>
    <Word x={540} y={520} size={260} rot={-3}>BUCKET</Word>
  </Frame>
);

/** Third set, from the user's idea: sacrifice the janitor. Everyone points, he stands over the pit. */
export const SacrificeSet: React.FC = () => {
  const dark = (l: Look): Look => ({ ...l, body: "#120a18", limbs: "#120a18", legs: "#120a18", outfit: "#120a18", coverall: undefined, skin: "#120a18", workCap: undefined, hood: "#120a18", gloves: "#120a18", boots: "#120a18", shortHair: undefined, mouth: undefined, brows: undefined });
  return (
    <Frame w={1280} h={720} id="sc" stops={[[0, "#1a0b20"], [0.55, "#6d1626"], [1, "#ff5a2a"]]}>
      <Glow id="scg" x={650} y={700} r={620} color="#ff7a2a" strength={1} />
      <path d="M560,-20 H760 L900,560 H420Z" fill="#ffe9a0" opacity={0.38} />
      <g stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
        <g transform="translate(1040,470) rotate(28) scale(1.15)"><PropArt kind="claw" /></g>
        <g transform="translate(270,470) rotate(-28) scale(-1.15,1.15)"><PropArt kind="claw" /></g>
      </g>
      <path d="M380,725 H930 L905,760 H400Z" fill="#3a2340" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <Scared hx={655} hy={358} s={0.74} look={[0, 0.5]} armF={[1.75, 0.75]} armB={[-1.75, -0.75]} />
      <Stick x={95} floor={960} scale={0.95} look={dark(MILO)} pose={{ ...STAND, armF: [1.75, 0.05] }} />
      <Stick x={300} floor={1040} scale={0.95} look={dark(MILO)} pose={{ ...STAND, armF: [1.95, 0.05] }} />
      <Stick x={1190} floor={960} scale={0.95} facing={-1} look={dark(MILO)} pose={{ ...STAND, armF: [1.75, 0.05] }} />
      <Stick x={985} floor={1040} scale={0.95} facing={-1} look={dark(MILO)} pose={{ ...STAND, armF: [1.95, 0.05] }} />
      <Word x={640} y={178} size={165} rot={-2}>SACRIFICE HIM</Word>
    </Frame>
  );
};

/** Episode 1, part 2 (wide): at the back of his own funeral, with the wrong picture on the stage. */
export const Ep1Part2: React.FC = () => (
  <Frame w={1280} h={720} id="e2" stops={[[0, "#8a7bd0"], [0.7, "#f2b8a0"], [1, "#e59a86"]]}>
    <rect x={560} y={640} width={740} height={100} fill="#6b4a3a" stroke={C.ink} strokeWidth={9} />
    <Stick x={1130} floor={642} scale={0.86} facing={-1} look={{ ...KANE, mouth: "smirk" }} pose={{ ...STAND, armF: [0.85, 0.45] }} />
    <Stick x={975} floor={642} scale={0.66} facing={-1} look={{ ...THEO, mouth: "frown", brows: 1 }} />
    <g transform="translate(735,408) rotate(-3)">
      <path d="M-30,130 L-90,235 M30,130 L90,235" stroke={C.ink} strokeWidth={14} />
      <rect x={-118} y={-150} width={236} height={285} fill="#fff6e0" stroke={C.ink} strokeWidth={14} />
      <rect x={-94} y={-126} width={188} height={237} fill="#9fb4bd" stroke={C.ink} strokeWidth={6} />
      <svg x={-91} y={-123} width={182} height={231} viewBox="0 0 182 231"><Stick x={91} floor={0} hip={[91, 330]} scale={0.62} look={{ ...MILO, shortHair: "#8d8a86", moustache: "#8d8a86", mouth: undefined, brows: 0 }} lookAt={0} /></svg>
      <rect x={-128} y={104} width={256} height={76} rx={8} fill={C.ink} />
      <text y={164} textAnchor="middle" fontFamily={FONT.title} fontSize={62} fill="#fff6e0" letterSpacing={2}>RIP MILO</text>
    </g>
    <Scared hx={290} hy={490} s={1.6} rot={-6} look={[0.9, -0.3]} armF={[0.3, 0.2]} armB={[-0.3, -0.2]} />
    <Word x={420} y={190} size={150} rot={-3}>{"I'M NOT DEAD"}</Word>
  </Frame>
);


/** New Episode 1. 1: hanging by the mop over the monster, because the lowest level goes. */
const Lv: React.FC<{ x: number; y: number; s?: number; name: string; lv: string; hot?: boolean; rot?: number }> = ({ x, y, s = 1, name, lv, hot, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} textAnchor="middle">
    <rect x={-120} y={-70} width={240} height={140} rx={16} fill="#141424" stroke={hot ? "#ff4d5e" : "#fff"} strokeWidth={9} />
    <text y={-24} fontFamily={FONT.caption} fontSize={34} fill="#fff">{name}</text>
    <text y={50} fontFamily={FONT.title} fontSize={78} fill={hot ? "#ff5b5b" : YELLOW}>{lv}</text>
  </g>
);
export const HangSet: React.FC = () => (
  <Frame w={1280} h={720} id="hs" stops={[[0, "#3a2a66"], [0.42, "#6b2458"], [1, "#ff5a2a"]]}>
    <Glow id="hg" x={880} y={600} r={520} color="#ffb03a" strength={0.95} />
    <g transform="translate(905,740) rotate(90) scale(1.15)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round"><PropArt kind="claw" /></g>
    <path d="M-20,170 H590 L615,205 L575,250 L590,340 L530,420 L560,560 L500,740 H-20Z" fill="#3a3052" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-20,170 H590 L615,205 L-20,220Z" fill="#7a6890" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <path d="M1300,170 H1180 L1162,205 L1200,260 L1185,380 L1250,520 L1255,740 H1300Z" fill="#3a3052" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M1300,170 H1180 L1162,205 L1300,220Z" fill="#7a6890" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <g transform="translate(790,160) rotate(90) scale(1.6)"><PropArt kind="mop" /></g>
    <Scared hx={880} hy={245} s={0.8} look={[0, 0.9]} armF={[2.4, 0.1]} armB={[-2.4, -0.1]} />
    <Lv x={1125} y={320} s={0.95} name="MILO" lv="LV. 1" rot={5} />
    <Word x={265} y={330} size={135} rot={-3} fill="#fff">LOWEST</Word>
    <Word x={265} y={485} size={135} rot={-3} fill="#fff">LEVEL</Word>
    <Word x={265} y={670} size={170} rot={-3}>GOES</Word>
  </Frame>
);
/** New Episode 1. 2: the strongest man in the city pushes the weakest one in. */
export const PushSet: React.FC = () => (
  <Frame w={1280} h={720} id="pu" stops={[[0, "#241a45"], [0.6, "#5a2a7a"], [1, "#c23a4a"]]}>
    <Burst x={700} y={400} color="#ffd36a" r0={250} o={0.25} />
    <path d="M-20,640 H760 L790,670 L750,740 H-20Z" fill="#3a3052" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <Glow id="pg" x={1060} y={740} r={420} color="#ff4a2a" strength={1} />
    <Stick x={430} floor={650} scale={0.76} facing={1} look={{ ...KANE, mouth: "smile", brows: -1 }} pose={{ ...STAND, armF: [1.5, 0.02], armB: [1.32, 0.05], lean: 0.24, legF: [0.4, 0.1], legB: [-0.5, 0.1] }} lookAt={0.7} />
    <path transform="translate(-35,45)" d={"M690,300 L735,345 L795,320 L770,378 L820,420 L757,424 L740,484 L712,428 L650,440 L690,390 L655,340 L700,350Z"} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <Scared hx={930} hy={370} s={0.9} rot={24} look={[-0.7, 0.3]} />
    <Lv x={175} y={360} s={1.3} name="CAPTAIN" lv="LV. 90" hot rot={-4} />
    <Lv x={1125} y={590} s={1.1} name="JANITOR" lv="LV. 1" rot={6} />
    <Word x={640} y={150} size={138} rot={-2}>NO ONE WILL MISS HIM</Word>
  </Frame>
);
/** New Episode 1. 3: everybody gets armor. He gets a spoon. */
export const SpoonSet: React.FC = () => (
  <Frame w={1280} h={720} id="sp" radial stops={[[0, "#7fe0d0"], [0.5, "#2a7f8a"], [1, "#0e2a3a"]]}>
    <path d="M-20,740 V640 H1300 V740Z" fill="#14303d" stroke={C.ink} strokeWidth={9} />
    <g transform="translate(1000,420) rotate(-4) scale(1.6)" stroke={C.ink} strokeWidth={7} strokeLinejoin="round"><PropArt kind="claw" /></g>
    <Glow id="sg" x={505} y={400} r={170} color="#fff" strength={0.9} />
    <g transform="translate(470,470) rotate(28) scale(2.1)"><PropArt kind="spoon" /></g>
    <Scared hx={225} hy={440} s={1.3} rot={-3} look={[1, -0.1]} armF={[1.75, 0.4]} armB={[-0.8, -0.5]} />
    <Lv x={600} y={600} s={1.05} name="SPOON" lv="LV. 0" rot={-4} />
    <Lv x={1110} y={610} s={1.05} name="MONSTER" lv="LV. 71" hot rot={4} />
    <Word x={640} y={165} size={165} rot={-2}>MY ONLY WEAPON</Word>
  </Frame>
);

registerRoot(() => (
  <>
    <Composition id="A" component={A} durationInFrames={1} fps={30} width={W} height={H} defaultProps={{ words: "WHY ME?" }} />
    {([["Short1", Short1], ["Short2", Short2], ["Short3", Short3], ["Short4", Short4], ["Clip1", Clip1], ["Clip2", Clip2], ["Clip3", Clip3], ["Clip4", Clip4]] as const).map(([id, c]) => <Composition key={id} id={id} component={c} durationInFrames={1} fps={30} width={W} height={H} />)}
    <Composition id="Tag" component={Tag} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ big: "100%", small: "CLEAN RATE", bs: 215, ss: 122 }} />
    <Composition id="Ep1Part1" component={Ep1Part1} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ X: 850, F: 1 as const, S: 1 }} />
    {([["Ep1Part2", Ep1Part2], ["GoatSet", GoatSet], ["HallSet", HallSet], ["PickSet", PickSet], ["DinnerSet", DinnerSet], ["MopSet", MopSet], ["SacrificeSet", SacrificeSet], ["LegalSet", LegalSet], ["DoorSet", DoorSet], ["HangSet", HangSet], ["PushSet", PushSet], ["SpoonSet", SpoonSet]] as const).map(([id, c]) => <Composition key={id} id={id} component={c} durationInFrames={1} fps={30} width={1280} height={720} />)}
  </>
));
