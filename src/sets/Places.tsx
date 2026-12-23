import React from "react";
import { lookFor } from "../cast/cast";
import { Glow } from "../kit/Atmos";
import { Goat } from "../kit/Goat";
import { PropArt } from "../kit/Props";
import { STAND, Stick } from "../kit/Stick";
import { C } from "../kit/style";

type SetProps = { width: number; height: number; ground: number; frame: number };

/** The janitor's mop closet: plank walls, shelves of bottles, one bare bulb. Doors come from features. */
export const Closet: React.FC<SetProps> = ({ width: W, height: H, ground, frame }) => {
  const u = Math.min(W, H) / 1080;
  const sw = 4 * u;
  const sway = Math.sin(frame / 34) * 10 * u;
  return (
    <g stroke={C.ink} strokeWidth={sw} strokeLinejoin="round">
      <rect width={W} height={ground} fill="#5c6b5f" stroke="none" />
      {Array.from({ length: Math.ceil(W / (130 * u)) + 1 }, (_, i) => <line key={i} x1={i * 130 * u} x2={i * 130 * u} y1={0} y2={ground} stroke="#4d5a50" strokeWidth={6 * u} />)}
      {[0.04, 0.7].map((sx, k) => (
        <g key={k}>
          {[540, 380].map((sy, r) => (
            <g key={r}>
              <rect x={W * sx} y={ground - sy * u} width={W * 0.26} height={18 * u} fill="#7a5a3c" />
              {Array.from({ length: 5 }, (_, i) => {
                const h = (56 + ((i * 37 + r * 23 + k * 11) % 44)) * u;
                return <rect key={i} x={W * sx + W * 0.26 * (0.05 + i * 0.19)} y={ground - sy * u - h} width={W * 0.03} height={h} rx={6 * u} fill={["#c26b4a", "#d9c27a", "#6f93a8", "#b8b2a4", "#8c6fa0"][(i + r + k) % 5]} />;
              })}
            </g>
          ))}
        </g>
      ))}
      {[0.07, 0.115, 0.95].map((bx, i) => <g key={i} transform={`translate(${W * bx},${ground - 236 * u * 1.1}) rotate(${i % 2 ? 7 : -5}) scale(${u * 1.1})`}><PropArt kind={i % 2 ? "mop" : "broom"} /></g>)}
      <line x1={W * 0.5} x2={W * 0.5 + sway} y1={0} y2={ground * 0.16} strokeWidth={6 * u} />
      <circle cx={W * 0.5 + sway} cy={ground * 0.19} r={24 * u} fill="#fff1c4" />
      <Glow id="closetBulb" x={W * 0.5 + sway} y={ground * 0.19} r={620 * u} color="#ffd98a" strength={0.42 + 0.04 * Math.sin(frame / 3)} />
      <rect y={ground} width={W} height={H - ground} fill="#3e3a36" />
      <line x1={0} x2={W} y1={ground} y2={ground} strokeWidth={sw * 1.5} />
      <path d={`M${W * 0.44},${ground + 60 * u} h${W * 0.12} M${W * 0.46},${ground + 80 * u} h${W * 0.08}`} stroke="#25221f" strokeWidth={8 * u} />
    </g>
  );
};

/** The city pay office: dull tiles, a rope line, strip lights. The window itself is the pay_window feature. */
export const Office: React.FC<SetProps> = ({ width: W, height: H, ground }) => {
  const u = Math.min(W, H) / 1080;
  const sw = 4 * u;
  return (
    <g stroke={C.ink} strokeWidth={sw} strokeLinejoin="round">
      <rect width={W} height={ground} fill="#b9b49c" stroke="none" />
      <rect y={ground - 260 * u} width={W} height={260 * u} fill="#7f8f86" />
      {Array.from({ length: Math.ceil(W / (120 * u)) + 1 }, (_, i) => <line key={i} x1={i * 120 * u} x2={i * 120 * u} y1={ground - 260 * u} y2={ground} stroke="#6b7a72" />)}
      {[0.2, 0.5, 0.8].map((x) => <g key={x}><rect x={W * x - 120 * u} y={24 * u} width={240 * u} height={20 * u} rx={10 * u} fill="#fffbe8" /><Glow id={`of${x}`} x={W * x} y={40 * u} r={430 * u} color="#fff6d0" strength={0.35} /></g>)}
      <g transform={`translate(${W * 0.1},${ground - 560 * u})`}>
        <circle r={62 * u} fill="#f4f0e2" /><path d={`M0,0 V${-40 * u} M0,0 L${28 * u},${14 * u}`} strokeWidth={8 * u} />
      </g>
      <rect y={ground} width={W} height={H - ground} fill="#5d5a52" />
      <line x1={0} x2={W} y1={ground} y2={ground} strokeWidth={sw * 1.5} />
    </g>
  );
};

type F = { x: number; floor: number; s: number; frame: number };
const txt = { textAnchor: "middle" as const, fontFamily: "sans-serif", fontWeight: 900, stroke: "none", fill: C.ink };

/** Hatch marked PAY with the clerk behind it. shut 0..1 brings the shutter down. */
export const PayWindow: React.FC<F & { shut: number }> = ({ x, floor, s, frame, shut }) => (
  <g transform={`translate(${x},${floor}) scale(${s})`} stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
    <defs><clipPath id="payClip"><rect x={-230} y={-800} width={460} height={440} /></clipPath></defs>
    <rect x={-290} y={-960} width={580} height={960} fill="#8d8570" />
    <rect x={-150} y={-940} width={300} height={104} fill="#f2f0e6" /><text {...txt} y={-862} fontSize={82}>PAY</text>
    <rect x={-230} y={-800} width={460} height={440} fill="#4b4a40" />
    <g clipPath="url(#payClip)">
      <Stick x={0} floor={-140} scale={0.95} look={{ ...lookFor("villager1"), mouth: "flat", brows: 0 }} facing={-1} pose={{ ...STAND, headTilt: 0.12 + 0.03 * Math.sin(frame / 20) }} />
      <g transform={`translate(0,${-446 * (1 - shut)})`}>
        <rect x={-236} y={-806} width={472} height={450} fill="#9aa3ab" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-236} x2={236} y1={-750 + i * 54} y2={-750 + i * 54} strokeWidth={6} />)}
        <text {...txt} y={-540} fontSize={74}>CLOSED</text>
      </g>
    </g>
    <rect x={-300} y={-370} width={600} height={50} fill="#6e5a40" />
  </g>
);

/** Plain door with a sign. off 0..1 throws it off its hinges, broom wedges a broom through the handle, bend rattles the handle. */
export const SignDoor: React.FC<F & { text?: string; off?: number; broom?: boolean; rattle?: number; wood?: boolean; peek?: boolean }> = ({ x, floor, s, frame, text, off = 0, broom, rattle = 0, wood, peek }) => (
  <g transform={`translate(${x},${floor}) scale(${s})`} stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
    <rect x={-193} y={-828} width={386} height={828} fill={wood ? "#4b3828" : "#4a5557"} />
    <rect x={-165} y={-800} width={330} height={800} fill={wood ? "#f3dfb0" : "#17322f"} />
    <g transform={wood && off ? `translate(${-off * 420},${-20 - 500 * off * (1 - off)}) scale(1,${1 - 0.84 * off}) rotate(${-90 * off})` : `translate(${-off * 520 + (rattle ? Math.sin(frame * 1.8) * 5 * rattle : 0)},${-off * 260}) rotate(${-off * 50})`}>
      <rect x={-165} y={-800} width={330} height={800} fill={wood ? "#8a6647" : "#7d8789"} />
      {wood ? <path d="M-60,-790 V-10 M55,-790 V-10" stroke="#6e4e38" strokeWidth={7} /> : null}
      {text ? <><rect x={-145} y={-740} width={290} height={peek ? 78 : 130} fill="#f2f0e6" />{text.split("|").map((l, i, a) => <text key={i} {...txt} y={(peek ? -686 : a.length > 1 ? -690 : -662) + i * 48} fontSize={l.length > 9 ? 38 : 46}>{l}</text>)}</> : null}
      {peek ? (
        <g>
          <rect x={-115} y={-630} width={230} height={250} fill="#ffe2a0" />
          <path d="M-70,-384 V-500 H-10 M-70,-440 H-10 V-384" fill="none" strokeWidth={14} stroke="#6e4e38" />
          <rect x={10} y={-444} width={92} height={14} fill="#6e4e38" />
          <g transform="translate(54,-508) scale(0.62)"><PropArt kind="coffee" frame={frame} /></g>
          <path d="M-115,-505 H115" strokeWidth={5} opacity={0.35} />
        </g>
      ) : null}
      <g transform={`translate(122,-360) rotate(${rattle * 34})`}><circle r={20} fill="#c4ccd3" /><path d="M0,0 H-52" strokeWidth={20} /><path d="M0,0 H-52" stroke="#c4ccd3" strokeWidth={9} /></g>
      {broom ? <g transform="translate(40,-372) rotate(84) scale(0.8)"><PropArt kind="broom" /></g> : null}
    </g>
  </g>
);

/** The wall over the hidden door. wiped 0..1 peels one stripe of paint off and shows grey metal and STAFF ON. */
export const PaintedDoor: React.FC<F & { wiped: number }> = ({ x, floor, s, frame, wiped }) => (
  <g transform={`translate(${x},${floor}) scale(${s})`} strokeLinejoin="round">
    <defs><clipPath id="stripe"><path d={`M-190,-660 L${-190 + 390 * wiped},-690 l14,40 l-22,30 l20,44 l-26,28 L-190,-500Z`} /></clipPath></defs>
    {wiped > 0 ? <Glow id="pdGlow" x={0} y={-590} r={420} color="#5fe3d0" strength={0.45 * wiped + 0.08 * Math.sin(frame / 8)} /> : null}
    <g clipPath="url(#stripe)">
      <rect x={-190} y={-800} width={380} height={800} fill="#87959a" />
      <rect x={-160} y={-650} width={400} height={110} fill="#f2f0e6" stroke={C.ink} strokeWidth={8} />
      <text x={-140} y={-572} fontFamily="sans-serif" fontWeight={900} fontSize={66} fill={C.ink}>STAFF ON</text>
    </g>
    {wiped > 0 ? <path d={`M-190,-660 L${-190 + 390 * wiped},-690 l14,40 l-22,30 l20,44 l-26,28 L-190,-500Z`} fill="none" stroke={C.ink} strokeWidth={9} /> : null}
    {wiped > 0.9 ? <path d="M176,-520 q40,60 6,130 q-24,40 -50,20 q30,-70 0,-140Z" fill="#5c6b5f" stroke={C.ink} strokeWidth={7} /> : null}
  </g>
);

/** Rack with rows of old time cards, the punch clock beside it. blank lights up the last, empty card. */
export const TimeRack: React.FC<F & { lit: boolean }> = ({ x, floor, s, frame, lit }) => (
  <g transform={`translate(${x},${floor}) scale(${s})`} stroke={C.ink} strokeWidth={7} strokeLinejoin="round">
    <rect x={-430} y={-800} width={620} height={640} fill="#4f4538" />
    {Array.from({ length: 40 }, (_, i) => {
      const c = i % 8, r = Math.floor(i / 8), last = i === 39;
      return (
        <g key={i} transform={`translate(${-412 + c * 75},${-784 + r * 124})`}>
          {last && lit ? <Glow id="blankCard" x={30} y={50} r={170} color="#5fe3d0" strength={0.9} /> : null}
          <rect width={60} height={100} rx={4} fill={last ? "#ffffff" : ["#cdbb8c", "#c2ae80", "#d6c69a"][i % 3]} strokeWidth={5} />
          {last ? null : <path d={`M9,18 h${30 + ((i * 7) % 12)} M9,38 h42 M9,52 h42 M9,66 h34`} stroke="#6e6046" strokeWidth={5} />}
        </g>
      );
    })}
    <g transform="translate(330,-560)">
      <rect x={-100} y={-140} width={200} height={300} rx={18} fill="#6b7783" />
      <circle cy={-44} r={70} fill="#f6f1e2" />
      <path d={`M0,-44 V-90 M0,-44 L${38 * Math.sin(Math.floor(frame / 30) * 0.5236)},${-44 - 38 * Math.cos(Math.floor(frame / 30) * 0.5236)}`} strokeWidth={9} />
      <rect x={-62} y={66} width={124} height={22} fill="#17131f" />
    </g>
  </g>
);

/** Someone with a mop, only a shadow, in a block of light. near 0..1 makes it bigger. */
export const MopShadow: React.FC<F & { near: number }> = ({ x, floor, s, frame, near }) => (
  <g>
    <Glow id="msGlow" x={x} y={floor - 420 * s} r={720 * s} color="#bffcef" strength={0.7} />
    <g transform={`translate(${x},${floor}) scale(${s * (0.75 + 0.5 * near)})`} fill="#0c0a12">
      <path d="M-86,0 L-70,-250 Q-104,-300 -88,-430 Q-70,-500 0,-500 Q70,-500 88,-430 Q104,-300 70,-250 L86,0 H22 L4,-210 L-22,0Z" />
      <circle cy={-590} r={96} /><path d="M-104,-606 Q-90,-712 0,-712 Q90,-712 104,-606 L150,-590 L-104,-590Z" />
      <path d="M70,-440 L170,-330 L156,-306 L60,-380Z" />
      <g transform={`rotate(${2 * Math.sin(frame / 25)} 165 0)`}><rect x={155} y={-620} width={20} height={600} /><path d="M118,-60 H212 L240,0 H90Z" /></g>
    </g>
  </g>
);

/** Big clawed shadow climbing the wall. back 0..1 makes it shrink away. */
export const ClawShadow: React.FC<{ x: number; W: number; H: number; floor: number; frame: number; up: number; back: number }> = ({ x, W, H, floor, frame, up, back }) => {
  const k = (H * 0.78) / 900;
  return (
    <g opacity={0.82 * (1 - back * 0.55)} transform={`translate(${x + back * W * 0.34},${floor + (1 - up) * H * 0.8}) scale(${k * (1 - back * 0.45)}) rotate(${Math.sin(frame / 16) * 1.6})`} fill="#07050d">
      <path d="M-330,0 Q-390,-420 -220,-640 L-260,-820 L-120,-720 Q0,-780 120,-720 L260,-820 L220,-640 Q390,-420 330,0Z" />
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d},1) translate(0,${-20 * Math.sin(frame / 9 + d)})`}>
          <path d="M250,-420 Q470,-560 500,-760 L560,-740 Q560,-480 300,-280Z" />
          {[-34, 0, 34].map((a) => <path key={a} d="M-26,0 Q-10,-120 10,-190 Q34,-110 26,0Z" transform={`translate(${530 + a * 1.3},-740) rotate(${a})`} />)}
        </g>
      ))}
      {[-1, 1].map((d) => <path key={d} d={`M${d * 50},-560 L${d * 150},-600 L${d * 120},-530Z`} fill="#ff5a4a" />)}
    </g>
  );
};

/** The goat's own shadow on the wall behind him, far too big: same horns, same beard. Joined to him at the feet. */
export const GoatShadow: React.FC<{ x: number; W: number; H: number; floor: number; up: number; frame: number }> = ({ x, W, H, floor, up, frame }) => {
  const k = (Math.min(W, H) * 0.0031) * (0.25 + 0.75 * up);
  return (
    <g>
      <g opacity={0.62 * Math.min(1, up * 3)} style={{ filter: "brightness(0)" }}><Goat x={x + Math.sin(frame / 17) * 4} floor={floor} scale={k} facing={1} /></g>
    </g>
  );
};

/** Wet boot prints that appear one by one from x0 to x1. n = how many are out. */
export const Footprints: React.FC<{ x0: number; x1: number; y: number; s: number; shown: number; count: number }> = ({ x0, x1, y, s, shown, count }) => (
  <g fill="#8fe6f5" stroke={C.ink} strokeWidth={4 * s}>
    {Array.from({ length: Math.min(count, Math.floor(shown)) }, (_, i) => {
      const d = x1 >= x0 ? 1 : -1;
      return (
        <g key={i} transform={`translate(${x0 + ((x1 - x0) * i) / Math.max(1, count - 1)},${y + (i % 2 ? 34 : 0) * s}) scale(${d * s * 1.15},${s * 1.15})`}>
          <ellipse cx={18} rx={44} ry={15} /><ellipse cx={-48} rx={20} ry={12} />
        </g>
      );
    })}
  </g>
);

/** A whole wall of black gunk with one clean square the size of a plate. */
export const GunkWall: React.FC<{ W: number; floor: number; s: number; x: number; frame: number }> = ({ W, floor, s, x, frame }) => (
  <g>
    <rect x={-W} y={-floor} width={W * 3} height={floor * 2} fill="#17131c" />
    {Array.from({ length: 60 }, (_, i) => {
      const r = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, q = Math.abs(Math.sin(i * 37.1) * 24634.6) % 1;
      const R = (46 + 60 * q) * s;
      return <g key={i}><circle cx={r * W} cy={q * floor} r={R * (1 + 0.03 * Math.sin(frame / 11 + i))} fill="#2b2333" stroke={C.ink} strokeWidth={6 * s} /><circle cx={r * W - R * 0.3} cy={q * floor - R * 0.3} r={R * 0.2} fill="#6a5a7a" /></g>;
    })}
    <Glow id="cleanSq" x={x} y={floor - 420 * s} r={210 * s} color="#fff6d0" strength={0.6} />
    <rect x={x - 82 * s} y={floor - 500 * s} width={164 * s} height={164 * s} fill="#d9cfe4" stroke={C.ink} strokeWidth={8 * s} />
    <path d={`M${x - 56 * s},${floor - 360 * s} l${112 * s},${-112 * s}`} stroke="#fff" strokeWidth={12 * s} strokeLinecap="round" />
  </g>
);

/** The light that hands out jobs. It hangs over someone; broken makes it flicker and drift off. */
export const JobLight: React.FC<{ x: number; floor: number; s: number; frame: number; broken: number }> = ({ x, floor, s, frame, broken }) => {
  const on = broken < 0 ? 1 : broken > 74 ? 1 : (Math.floor(broken / 4) * 7) % 3 ? 0.25 : 1;
  const away = broken < 0 || broken > 74 ? 0 : Math.sin(Math.min(1, broken / 74) * Math.PI);
  const cx = x + away * 420 * s + 8 * s * Math.sin(frame / 14);
  const cy = floor - 850 * s + 10 * s * Math.sin(frame / 10);
  return (
    <g>
      <path d={`M${cx - 60 * s},${cy} L${cx - 260 * s},${floor} H${cx + 260 * s} L${cx + 60 * s},${cy}Z`} fill="#ffe9a8" opacity={0.3 * on} />
      <Glow id="jobLight" x={cx} y={cy} r={330 * s} color="#ffe08a" strength={0.95 * on} />
      <path d={Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + frame / 50; const r = (i % 2 ? 46 : 86) * s; return `${i ? "L" : "M"}${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`; }).join("") + "Z"} fill={on > 0.5 ? "#fff6d0" : "#b59d5c"} stroke={C.ink} strokeWidth={7 * s} strokeLinejoin="round" />
    </g>
  );
};

/** Framed little pictures of Milo mopping, floating up past him while he falls. */
export const Memories: React.FC<{ W: number; H: number; u: number; frame: number }> = ({ W, H, u, frame }) => (
  <g>
    {[0.13, 0.84, 0.24, 0.73].map((px, i) => {
      const y = H * 1.1 - ((frame * 7 * u + i * H * 0.36) % (H * 1.5));
      return (
        <g key={i} transform={`translate(${W * px},${y}) rotate(${[-8, 6, 9, -5][i]}) scale(${u * 1.05})`} stroke={C.ink} strokeWidth={7}>
          <rect x={-135} y={-150} width={270} height={290} fill="#f6f1e2" />
          <rect x={-115} y={-130} width={230} height={210} fill={["#7a5578", "#5c6b5f", "#8a6647", "#4a5a7a"][i]} />
          <Stick x={-20} floor={72} scale={0.27} look={lookFor("milo")} facing={1} pose={{ ...STAND, armF: [0.9 + 0.3 * Math.sin(frame / 5 + i), 0.2], armB: [0.6, 0.3], lean: 0.12 }} holdF={<PropArt kind="mop" />} />
        </g>
      );
    })}
  </g>
);

/** Backs of heads along the bottom: we stand in the crowd. */
export const Crowd: React.FC<{ W: number; H: number; y: number; s: number; frame: number }> = ({ W, y, s, frame }) => (
  <g stroke={C.ink} strokeWidth={8 * s}>
    {Array.from({ length: Math.ceil(W / (190 * s)) + 1 }, (_, i) => {
      const cx = i * 190 * s, b = y + ((i * 47) % 60) * s + 3 * s * Math.sin(frame / 18 + i);
      return <g key={i}><path d={`M${cx - 130 * s},${b + 420 * s} Q${cx - 120 * s},${b + 90 * s} ${cx},${b + 84 * s} Q${cx + 120 * s},${b + 90 * s} ${cx + 130 * s},${b + 420 * s}Z`} fill={["#3d3346", "#4a3d38", "#36404a"][i % 3]} /><circle cx={cx} cy={b} r={88 * s} fill={["#3b2a1f", "#6b5a4a", "#241f2b", "#7a4a2f"][i % 4]} /></g>;
    })}
  </g>
);
