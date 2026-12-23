import React from "react";
import { interpolate, random } from "remotion";
import { KANE } from "../cast/cast";
import { Glow } from "../kit/Atmos";
import { Goat } from "../kit/Goat";
import { PropArt, type PropName } from "../kit/Props";
import { STAND, Stick, type Look } from "../kit/Stick";
import { C, FONT } from "../kit/style";
import { StaffDoor } from "../sets/Features";
import type { FeatureCue } from "./types";

/**
 * One-off pieces for a scene, used as { type: "art", name: "..." } in `features`.
 * `t` = frames since `at`, `q` = frames since `off` (negative = not yet, no cue = -1). Sizes follow S (character scale) or u (frame).
 */
export interface ArtCtx { f: FeatureCue; x: number; W: number; H: number; u: number; S: number; floor: number; frame: number; t: number; q: number; tall: boolean; progress: number }
type Art = React.FC<ArtCtx>;
const YELLOW = "#ffe03d";
const WATER = "#8fd6f5";
const lerp = (v: number, a: number[], b: number[]) => interpolate(v, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const pop = (t: number) => lerp(t, [0, 4, 8], [0.2, 1.18, 1]);
const txt = { textAnchor: "middle" as const, stroke: "none", fill: C.ink, fontFamily: FONT.caption, fontWeight: 900 };

/** Big outlined title words. */
export const Word: React.FC<{ x: number; y: number; size: number; rot?: number; fill?: string; children: string }> = ({ x, y, size, rot = 0, fill = YELLOW, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} fontFamily={FONT.title} fontSize={size} textAnchor="middle" letterSpacing={size * 0.02}>
    <text y={size * 0.05} fill={C.ink} stroke={C.ink} strokeWidth={size * 0.24} strokeLinejoin="round">{children}</text>
    <text fill={fill}>{children}</text>
  </g>
);

/* ---- the Wet Floor skill: always these two pieces, always the same ---- */
/** Yellow sign that pops out of the floor by itself, with light around it. */
const skill_sign: Art = ({ f, x, S, floor, t }) => {
  if (t < 0) return null;
  const up = t < 7 ? lerp(t, [0, 5, 7], [0, 1.2, 1]) : 1 + 0.03 * Math.sin(t / 5) * Math.exp(-t / 30);
  const k = S * (f.scale ?? 1) * 1.25;
  return (
    <g transform={`translate(${x},${floor + 26 * S}) scale(${k})`}>
      <g stroke={YELLOW} strokeWidth={11} strokeLinecap="round" opacity={lerp(t, [4, 8, 40, 60], [0, 1, 1, 0.5])}>
        {[-75, -50, -25, 0, 25, 50, 75].map((a) => <path key={a} d={`M0,${-190 - 12 * Math.sin(t / 4)} V-250`} transform={`rotate(${a} 0 -110)`} />)}
      </g>
      <g transform={`scale(${2 - up},${up}) translate(0,-250)`}><PropArt kind="caution_sign" /></g>
    </g>
  );
};
/** WET FLOOR! across the whole screen. flag "new" adds NEW SKILL over it. */
const skill_word: Art = ({ f, W, H, u, tall, t }) => {
  if (t < 0) return null;
  const k = t < 6 ? lerp(t, [0, 6], [2.2, 1]) : 1 + 0.05 * Math.sin(t * 1.3) * Math.exp(-(t - 6) / 8);
  const rise = lerp(t, [13, 21], [0, 1]), y = H * (tall ? 0.26 - 0.075 * rise : 0.27 - 0.1 * rise), rest = 1 - (tall ? 0.18 : 0.42) * rise; // slams in big, then lifts off the faces
  return (
    <g opacity={lerp(t, [0, 2], [0, 1])}>
      {f.flag === "new" ? <g opacity={1 - rise}><Word x={W / 2} y={y - (tall ? 170 : 165) * u} size={78 * u} fill="#fff">NEW SKILL</Word></g> : null}
      <g transform={`translate(${W / 2},${y}) scale(${k * rest})`}><Word x={0} y={0} size={(tall ? 172 : 235) * u} rot={-3}>WET FLOOR!</Word></g>
    </g>
  );
};
/** Big words for the first second of a Short, there from the very first frame so it reads with the sound off. | = new line. */
const hook: Art = ({ f, W, H, u, tall, t }) => {
  const rows = (f.text ?? "").split("|"), size = (tall ? 140 : 170) * u, k = 1 + 0.12 * Math.exp(-Math.max(0, t) / 3);
  return (
    <g transform={`translate(${W / 2},${H * (f.y ?? 0.115)}) scale(${k})`}>
      {rows.map((r, i) => <Word key={r} x={0} y={i * size * 1.06} size={size} rot={-2} fill={i === rows.length - 1 ? undefined : "#fff"}>{r}</Word>)}
    </g>
  );
};
const new_skill: Art = ({ W, H, u, tall, t }) => (t < 0 ? null : <g transform={`translate(${W / 2},${H * (tall ? 0.26 : 0.27) - (tall ? 170 : 165) * u}) scale(${pop(t)})`}><Word x={0} y={0} size={78 * u} fill="#fff">NEW SKILL</Word></g>);
/** The floor turning to water, spreading out from x. */
const wet: Art = ({ f, x, W, H, S, floor, frame, t }) => {
  if (t < 0) return null;
  const r = f.at === 0 ? W * 1.6 : lerp(t, [0, 14], [40, W * 1.6]);
  const y = floor - 24 * S;
  return (
    <g>
      <defs><clipPath id="wetClip"><ellipse cx={x} cy={floor + 30 * S} rx={r} ry={Math.max(30 * S, r * 0.55)} /></clipPath></defs>
      <g clipPath="url(#wetClip)">
        <rect x={-W} y={y} width={W * 3} height={H} fill={WATER} opacity={0.94} />
        <rect x={-W} y={y} width={W * 3} height={7 * S} fill="#fff" opacity={0.9} />
        {Array.from({ length: 16 }, (_, i) => {
          const px = ((i * 0.137 + 0.04) % 1) * W * 1.2 - W * 0.1, py = y + (40 + ((i * 53) % 190)) * S, l = (90 + ((i * 41) % 130)) * S;
          return <path key={i} d={`M${px + Math.sin(frame / 14 + i) * 26 * S},${py} h${l}`} stroke="#fff" strokeWidth={9 * S} strokeLinecap="round" opacity={0.5 + 0.4 * Math.sin(frame / 7 + i * 2)} />;
        })}
      </g>
      {f.at !== 0 && t < 20 ? <ellipse cx={x} cy={floor + 30 * S} rx={r} ry={r * 0.55} fill="none" stroke="#fff" strokeWidth={14 * S} opacity={1 - t / 20} /> : null}
    </g>
  );
};
/** Everything stops: a white blink and speed lines pointing at x. */
const freeze: Art = ({ x, W, H, u, floor, t }) => (t < 0 || t > 40 ? null : (
  <g>
    <g stroke="#fff" strokeWidth={9 * u} opacity={lerp(t, [0, 6, 40], [0, 0.55, 0])}>{Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2; return <path key={i} d={`M${x + Math.cos(a) * W * 0.36},${floor * 0.75 + Math.sin(a) * W * 0.36} L${x + Math.cos(a) * W},${floor * 0.75 + Math.sin(a) * W}`} />; })}</g>
    <rect width={W} height={H} fill="#fff" opacity={lerp(t, [0, 1, 7], [0.95, 0.8, 0])} />
  </g>
));

/** Any prop moving along keys: [seconds after at, x, height over floor in people, degrees, scale]. */
const move: Art = ({ f, W, S, floor, frame, t, q }) => {
  const ks = f.keys ?? [];
  if (t < 0 || !ks.length) return null;
  const s = t / 30;
  if (s < ks[0][0] || (q >= 0)) return null;
  let i = ks.findIndex((k) => k[0] > s);
  if (i < 0) i = ks.length - 1;
  const a = ks[Math.max(0, i - 1)], b = ks[i];
  const p = b[0] === a[0] ? 1 : Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])));
  const m = (n: number, d: number) => (a[n] ?? d) + ((b[n] ?? d) - (a[n] ?? d)) * p;
  const k = S * m(4, 1);
  return <g transform={`translate(${m(1, 0.5) * W},${floor - m(2, 0) * 680 * S}) rotate(${m(3, 0)}) scale(${k})`}>{(f.kind as string) === "cup" ? <Cup /> : <PropArt kind={f.kind as PropName} frame={frame} />}</g>;
};

export const Cup: React.FC<{ fill?: string }> = ({ fill = "#e2b84a" }) => (
  <g stroke={C.ink} strokeWidth={8} strokeLinejoin="round">
    <path d="M-46,-96 Q-96,-96 -86,-58 Q-78,-26 -34,-30 M46,-96 Q96,-96 86,-58 Q78,-26 34,-30" fill="none" strokeWidth={26} /><path d="M-46,-96 Q-96,-96 -86,-58 Q-78,-26 -34,-30 M46,-96 Q96,-96 86,-58 Q78,-26 34,-30" fill="none" stroke={fill} strokeWidth={11} />
    <path d="M-56,-116 H56 Q58,-20 14,-4 V30 H-14 V-4 Q-58,-20 -56,-116Z" fill={fill} /><rect x={-44} y={28} width={88} height={34} rx={5} fill="#5a4030" /><path d="M-30,-96 V-60" stroke="#fff3c0" strokeWidth={11} strokeLinecap="round" />
  </g>
);

/* ---- the funeral ---- */
/** Wooden stage from x to the right edge, black cloth and flowers in front. Its top is 0.22 people high. */
const stage: Art = ({ x, W, H, S, floor }) => {
  const top = floor - 150 * S, w = W * 1.3 - x;
  return (
    <g stroke={C.ink} strokeWidth={8 * S} strokeLinejoin="round">
      <rect x={x} y={top} width={w} height={H} fill="#6b4a3a" />
      <rect x={x - 20 * S} y={top - 22 * S} width={w} height={34 * S} fill="#8a6246" />
      {Array.from({ length: Math.ceil(w / (190 * S)) }, (_, i) => <path key={i} d={`M${x + i * 190 * S},${top + 14 * S} q${95 * S},${120 * S} ${190 * S},0Z`} fill="#1d1826" />)}
      {Array.from({ length: Math.ceil(w / (95 * S)) }, (_, i) => <g key={`f${i}`} transform={`translate(${x + (i * 95 + 40) * S},${top + (112 + (i % 2) * 24) * S}) scale(${S})`} strokeWidth={5}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={17 * Math.cos(a / 57.3)} cy={17 * Math.sin(a / 57.3)} r={13} fill={i % 3 ? "#fff" : "#d9b8e8"} />)}<circle r={9} fill="#ffd23f" /></g>)}
    </g>
  );
};
/** Gold rays and a picture frame: how Kane tells it. */
const painting: Art = ({ W, H, u, frame }) => (
  <g>
    <rect width={W} height={H} fill="#ffe9b0" />
    {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2 + frame / 160; const p = (d: number, o: number) => `${W / 2 + Math.cos(a + o) * d},${H * 0.45 + Math.sin(a + o) * d}`; return <path key={i} d={`M${W / 2},${H * 0.45} L${p(W * 1.3, -0.09)} L${p(W * 1.3, 0.09)}Z`} fill="#ffd070" />; })}
    <path d={`M-10,${H * 0.83} Q${W / 2},${H * 0.77} ${W + 10},${H * 0.83} V${H + 10} H-10Z`} fill="#8a6b8f" stroke={C.ink} strokeWidth={8 * u} />
  </g>
);
const frame_gold: Art = ({ W, H, u }) => <g fill="none"><rect x={26 * u} y={26 * u} width={W - 52 * u} height={H - 52 * u} stroke={C.ink} strokeWidth={66 * u} /><rect x={26 * u} y={26 * u} width={W - 52 * u} height={H - 52 * u} stroke="#d9a43a" strokeWidth={48 * u} /><rect x={48 * u} y={48 * u} width={W - 96 * u} height={H - 96 * u} stroke="#fff0b8" strokeWidth={7 * u} /></g>;
const goose: Art = ({ f, x, W, S, floor, frame }) => {
  const gx = x + ((f.to ?? 0.5) * W - x) * Math.min(1, frame / 60), hop = Math.abs(Math.sin(frame / 2.4)) * 24 * S, dir = (f.to ?? 0.5) * W > x ? 1 : -1;
  return (
    <g transform={`translate(${gx},${floor - hop}) scale(${S * 1.5 * dir},${S * 1.5})`} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      {[-14, 16].map((k, i) => <path key={k} d={`M${k},-46 l${Math.sin(frame / 2 + i * 3) * 22},40 h20`} fill="none" stroke="#e8862e" strokeWidth={9} />)}
      <path d="M-96,-108 Q-60,-150 20,-128 Q36,-200 70,-226 Q104,-240 112,-206 Q108,-182 84,-180 Q74,-120 58,-76 Q10,-28 -54,-52 Q-86,-68 -96,-108Z" fill="#fff" />
      <path d={`M-40,-104 Q-20,${-190 - Math.sin(frame / 2) * 40} -90,${-196 - Math.sin(frame / 2) * 50} Q-70,-120 -10,-70Z`} fill="#e7e3ee" />
      <path d="M108,-218 L164,-226 L118,-204 L160,-190 L104,-192Z" fill="#e8862e" /><circle cx={92} cy={-210} r={5} fill={C.ink} /><path d="M78,-228 l22,8" />
    </g>
  );
};

/* ---- notes in the curly K handwriting ---- */
/** Paper with handwriting filling the screen. Lines split by |, a line ending in K gets the curly tail. flag "bite" = goat had some. */
const note: Art = ({ f, x, W, H, u, tall, t }) => {
  if (t < 0) return null;
  const k = u * (f.scale ?? 1) * (tall ? 1.05 : 1.25) * (f.at ? pop(t) : 1), lines = (f.text ?? "").split("|");
  const size = 112, gap = 142, top = -((lines.length - 1) * gap) / 2 + 48, est = (l: string) => l.length * size * 0.64;
  return (
    <g transform={`translate(${f.x === undefined ? W / 2 : x},${(f.y ?? (tall ? 0.36 : 0.42)) * H}) rotate(-3) scale(${k})`}>
      <path d={`M-440,-300 H440 V${f.flag === "bite" ? 90 : 300} ${f.flag === "bite" ? "q-50,-20 -60,40 q-60,-10 -50,50 q-60,10 -40,60 q-40,20 -40,60" : ""} H-440Z`} transform="translate(16,18)" fill="#000" opacity={0.3} />
      <path d={`M-440,-300 H440 V${f.flag === "bite" ? 90 : 300} ${f.flag === "bite" ? "q-50,-20 -60,40 q-60,-10 -50,50 q-60,10 -40,60 q-40,20 -40,60" : ""} H-440Z`} fill="#fff6e0" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
      {(f.flag === "write" || f.flag === "statement") ? <g><path d="M-440,-300 V-560 H440 V-300" fill="#fff6e0" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" /><rect x={-434} y={-320} width={868} height={40} fill="#fff6e0" />
        {["STATEMENT", "I GOT SCARED. I RAN AWAY.", "KANE IS GREAT."].map((x, i) => <text key={x} y={[-468, -378, -308][i]} textAnchor="middle" fontFamily={FONT.caption} fontWeight={900} fontSize={i ? 46 : 74} fill={i ? "#6d6579" : C.ink}>{x}</text>)}
        <path d="M-380,190 H380" stroke={C.ink} strokeWidth={8} /></g> : null}
      {lines.map((l, i) => {
        const shown = f.flag === "write" ? l.slice(0, Math.max(0, Math.floor(t / 2.4) - lines.slice(0, i).join("").length)) : l;
        const right = est(l) / 2, y = top + i * gap, tail = l.endsWith("K") && shown.length === l.length;
        return <g key={i}><text x={l.endsWith("K") ? right - 60 : 0} y={y} textAnchor={l.endsWith("K") ? "end" : "middle"} fontFamily={FONT.hand} fontSize={size} fill={C.ink}>{shown}<tspan opacity={0}>{l.slice(shown.length)}</tspan></text>
          {tail ? <path d={`M${right - 68},${y - 4} q48,46 92,12 q26,-34 -8,-48 q-34,-2 -4,44 q34,30 78,4`} fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" /> : null}</g>;
      })}
    </g>
  );
};

/** A glowing hole with the goat's head in it, chewing the letters it bit off. at = it opens, off = it closes. */
const goat_peek: Art = ({ f, x, H, S, frame, t, q }) => {
  if (t < 0) return null;
  const r = 165 * S * (f.scale ?? 1) * pop(t) * (q < 0 ? 1 : lerp(q, [0, 6], [1, 0])), k = S * 1.45 * (f.scale ?? 1), chew = Math.abs(Math.sin(frame / 3));
  if (r < 1) return null;
  const hole = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283, z = r * (i % 2 ? 0.88 : 1.08); return `${z * Math.cos(a)},${z * Math.sin(a)}`; }).join(" ");
  return (
    <g transform={`translate(${x},${(f.y ?? 0.3) * H})`}>
      <defs><clipPath id="peekClip"><polygon points={hole} /></clipPath></defs>
      <polygon points={hole} fill="#8ff0dc" stroke={C.ink} strokeWidth={14 * S} strokeLinejoin="round" />
      <g clipPath="url(#peekClip)"><Goat x={-(f.flag === "left" ? -1 : 1) * 84 * k} floor={140 * k} facing={f.flag === "left" ? -1 : 1} scale={k} chew={chew} mouthful={f.text ? <g transform={f.flag === "left" ? "scale(-1,1)" : undefined}><rect x={-6} y={-16} width={50} height={32} fill="#f2f0e6" stroke={C.ink} strokeWidth={4} /><text x={19} y={9} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={24} fill={C.ink}>{f.text}</text></g> : undefined} /></g>
      <polygon points={hole} fill="none" stroke={C.ink} strokeWidth={10 * S} strokeLinejoin="round" />
    </g>
  );
};

/** The two papers one above the other, the same curly K circled in both. */
const two_k: Art = (c) => {
  const { f, W, H, u, tall, t } = c, s = f.scale ?? 1;
  const at = tall ? [[0.5, 0.21], [0.5, 0.5]] : [[0.27, 0.42], [0.73, 0.42]], k = tall ? 0.6 : 0.62, ring = lerp(t, [28, 40], [0, 1]);
  const one = (i: number, text: string, flag?: string) => {
    const [px, py] = at[i], paper = (note as (c: ArtCtx) => React.ReactElement)({ ...c, x: px * W, t: 99, f: { ...f, at: 0, x: px, y: py, text, flag, scale: k * s } as FeatureCue });
    return <g key={i} opacity={i ? lerp(t, [9, 14], [0, 1]) : 1} transform={i ? `translate(0,${lerp(t, [9, 15], [-90 * u, 0])})` : undefined}>{paper}</g>;
  };
  // the K sits at the right end of its line: "COME BACK" is line 2 of 2, "THANK" line 1 of 2
  const z = u * k * s * (tall ? 1.05 : 1.25), spot = [[282, 90], [200, -62]];
  return (
    <g>
      <rect width={W} height={H} fill="#02090b" opacity={0.45} />
      {one(0, "DO NOT|COME BACK", "bite")}{one(1, "NO THANK|YOU")}
      {ring > 0 ? spot.map(([dx, dy], i) => <ellipse key={i} cx={at[i][0] * W + dx * z} cy={at[i][1] * H + dy * z} rx={112 * z} ry={92 * z} fill="none" stroke="#c4262f" strokeWidth={15 * z} strokeDasharray={`${ring * 700 * z} ${900 * z}`} strokeLinecap="round" />) : null}
    </g>
  );
};
/** Milo's glove up close. Two fingers hang numb; flag "grey" = they turn to stone from `off` on. */
const hand: Art = ({ f, W, H, u, tall, frame, q }) => {
  const grey = f.flag === "grey", g = grey ? (q < 0 ? 0 : lerp(q, [0, 34], [0, 1])) : 0, k = u * (tall ? 1.35 : 1.5), glove = "#f0786a", line = { stroke: C.ink, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const fingers = [{ x: -128, l: 235, r: -12 }, { x: -44, l: 285, r: -4 }, { x: 44, l: 268, r: 5 }, { x: 124, l: 205, r: 14 }];
  return (
    <g>
      <Glow id="handGlow" x={W / 2} y={H * (tall ? 0.36 : 0.45)} r={760 * u} color={grey ? "#bfe9ff" : "#ffe6b0"} strength={0.4} />
      <g transform={`translate(${W / 2 + Math.sin(frame * 1.7) * 3 * u},${H * (tall ? 0.5 : 0.62)}) scale(${k}) rotate(-6)`} strokeWidth={13} {...line}>
        <path d="M-92,120 L-120,620 H120 L92,120Z" fill="#4c6f8f" /><path d="M-128,150 H128 V215 H-128Z" fill={glove} />
        {fingers.map((n, i) => {
          const numb = i > 1 || (grey && i === 1), gg = i === 1 ? lerp(g, [0.7, 1], [0, 0.38]) : g, wig = numb ? 0 : Math.sin(frame / 5 + i) * 5, bend = numb && !grey ? 24 + Math.sin(frame / 9 + i) * 3 : 0, id = `fg${i}`;
          return (
            <g key={i} transform={`translate(${n.x},-70) rotate(${n.r + wig + bend * (i === 2 ? 1 : 1.25)})`}>
              <defs><clipPath id={id}><rect x={-41} y={-n.l} width={82} height={n.l + 60} rx={41} /></clipPath></defs>
              <rect x={-41} y={-n.l} width={82} height={n.l + 60} rx={41} fill={glove} />
              {numb && gg > 0 ? <g clipPath={`url(#${id})`}><rect x={-50} y={-n.l - 10} width={100} height={(n.l + 70) * gg} fill="#9298a3" /><path d={`M-20,${-n.l + 30} l24,34 l-18,30 l30,38 l-14,30 M22,${-n.l + 120} l-20,26 l16,34`} fill="none" stroke="#565b66" strokeWidth={8} opacity={i === 1 ? 0 : lerp(g, [0.4, 1], [0, 1])} /></g> : null}
              <rect x={-41} y={-n.l} width={82} height={n.l + 60} rx={41} fill="none" />
              {numb && !grey ? <g stroke="#fff" strokeWidth={9} opacity={0.55 + 0.45 * Math.sin(frame / 3)}><path d={`M-62,${-n.l + 10} l-16,-24 M0,${-n.l - 24} v-30 M62,${-n.l + 10} l16,-24`} /></g> : null}
            </g>
          );
        })}
        <path d="M-165,-80 Q-172,90 -110,150 H110 Q172,90 165,-80 Q0,-120 -165,-80Z" fill={glove} stroke="none" /><path d="M-165,-60 Q-172,90 -110,150 H110 Q172,90 165,-60" fill="none" />
        <g transform="translate(-150,40) rotate(-58)"><rect x={-40} y={-190} width={80} height={220} rx={40} fill={glove} /></g><path d="M-60,30 Q-20,80 -34,128" fill="none" strokeWidth={9} />
      </g>
    </g>
  );
};

/* ---- the counter ---- */
/** GEAR at x and PAY at `to`: walls round two windows and the desk. off = the PAY shutter drops. */
const counter: Art = ({ f, x, W, S, floor, q }) => {
  const half = Math.min(225 * S, W * 0.125), x2 = (f.to ?? 0.86) * W, L = x - half - 90 * S, top = floor - 1000 * S, desk = floor - 330 * S, wt = floor - 800 * S;
  const shut = q < 0 ? 0 : lerp(q, [0, 5, 7, 9], [0, 1, 0.94, 1]);
  return (
    <g stroke={C.ink} strokeWidth={9 * S} strokeLinejoin="round">
      <defs><clipPath id="payHole"><rect x={x2 - half} y={wt} width={half * 2} height={desk - wt} /></clipPath></defs>
      <path fillRule="evenodd" d={`M${L},${top} H${W * 1.3} V${floor} H${L}Z M${x - half},${wt} V${desk} H${x + half} V${wt}Z M${x2 - half},${wt} V${desk} H${x2 + half} V${wt}Z`} fill="#8d8570" />
      {q >= 0 ? <g clipPath="url(#payHole)"><g transform={`translate(0,${(shut - 1) * (desk - wt)})`}><rect x={x2 - half - 9} y={wt} width={half * 2 + 18} height={desk - wt} fill="#9aa3ab" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${x2 - half},${wt + i * 54 * S} h${half * 2}`} strokeWidth={6 * S} />)}<text {...txt} x={x2} y={(wt + desk) / 2} fontSize={half * 0.42}>CLOSED</text></g></g> : null}
      {[[x, "GEAR"], [x2, "PAY"]].map(([cx, l]) => <g key={l}><rect x={(cx as number) - half * 0.8} y={floor - 945 * S} width={half * 1.6} height={112 * S} rx={10 * S} fill="#fff6e0" /><text {...txt} fontFamily={FONT.title} fontWeight={400} x={cx} y={floor - 860 * S} fontSize={88 * S}>{l}</text></g>)}
      <rect x={L} y={desk} width={W * 1.3} height={330 * S} fill="#7b7361" /><rect x={L - 30 * S} y={desk - 26 * S} width={W * 1.3} height={52 * S} fill="#a78a5e" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={L + (40 + i * 250) * S} y={desk + 70 * S} width={200 * S} height={210 * S} fill="none" stroke="#5f5848" />)}
    </g>
  );
};
const hole: Art = ({ f, x, W, S, floor }) => { const x2 = (f.to ?? 0.86) * W; return <rect x={x - 340 * S} y={floor - 900 * S} width={x2 - x + 900 * S} height={800 * S} fill="#33413f" />; };

/* ---- the chase ---- */
/** Kane in stone. off = his head comes off and rolls away. */
const STONE: Look = { ...KANE, body: "#b9bcc6", limbs: "#b9bcc6", legs: "#b9bcc6", skin: "#cfd2da", outfit: "#aeb2bd", outfitTrim: "#8e93a0", cape: { color: "#9ca0ad", lining: "#878b99" }, armor: { plate: "#c3c6cf", trim: "#8e93a0" }, gloves: "#b9bcc6", boots: "#a3a7b3", sweptHair: { color: "#a3a7b3", streak: "#dfe1e8" }, goatee: "#a3a7b3", mouth: "smile", brows: 0 };
const statue: Art = ({ f, x, S, floor, q }) => {
  const k = S * 0.95 * (f.scale ?? 1), base = floor - 210 * k, cut = base - 440 * k, dir = f.flag === "left" ? -1 : 1;
  const art = <Stick x={x} floor={base} scale={k} look={STONE} facing={dir as 1 | -1} pose={{ ...STAND, armF: [2.5, 0.1], armB: [-0.7, 1.4] }} />;
  const fall = Math.max(0, q), dy = Math.min(560 * k + 60 * S, 0.9 * fall * fall * S * 1.5 - 9 * fall * S), id = `st${Math.round(x)}`;
  return (
    <g>
      <defs><clipPath id={`${id}a`}><rect x={x - 900 * k} y={cut} width={1800 * k} height={900 * k} /><rect x={x + (dir > 0 ? 60 : -900) * k} y={base - 900 * k} width={840 * k} height={480 * k} /></clipPath><clipPath id={`${id}b`}><rect x={x - 190 * k} y={base - 900 * k} width={(dir > 0 ? 250 : 380) * k} height={900 * k - 440 * k} /></clipPath></defs>
      <g stroke={C.ink} strokeWidth={8 * k} strokeLinejoin="round"><rect x={x - 170 * k} y={base} width={340 * k} height={210 * k} fill="#8e93a0" /><rect x={x - 200 * k} y={base - 26 * k} width={400 * k} height={42 * k} fill="#a9adb9" /><text {...txt} x={x} y={base + 126 * k} fontSize={62 * k}>MY HERO</text></g>
      {q < 0 ? art : <><g clipPath={`url(#${id}a)`}>{art}</g><g transform={`translate(${-fall * 9 * S * dir},${dy}) rotate(${-fall * 9 * dir} ${x} ${cut - 100 * k})`}><g clipPath={`url(#${id}b)`}>{art}</g></g></>}
    </g>
  );
};
/** Tall double door. at = a sword comes through it. off = it falls in two halves. */
const big_door: Art = ({ x, S, floor, t, q }) => {
  const w = 480, h = 960, fall = Math.max(0, q);
  const panel = <g><rect x={-w / 2} y={-h} width={w} height={h} fill="#8a6647" /><path d={`M0,${-h} V0 M${-w / 2 + 40},${-h + 60} H-30 V-520 H${-w / 2 + 40}Z M30,${-h + 60} H${w / 2 - 40} V-520 H30Z M${-w / 2 + 40},-460 H-30 V-60 H${-w / 2 + 40}Z M30,-460 H${w / 2 - 40} V-60 H30Z`} fill="none" stroke="#5f4430" /><circle cx={-26} cy={-480} r={15} fill="#e2b84a" /><circle cx={26} cy={-480} r={15} fill="#e2b84a" /></g>;
  return (
    <g transform={`translate(${x},${floor}) scale(${S})`} stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
      <defs><clipPath id="bdA"><path d={`M-400,-1100 H400 V-760 L-400,-200Z`} /></clipPath><clipPath id="bdB"><path d={`M400,-760 L-400,-200 V60 H400Z`} /></clipPath></defs>
      <path d={`M${-w / 2 - 44},0 V${-h - 44} H${w / 2 + 44} V0 H${w / 2} V${-h} H${-w / 2} V0Z`} fill="#e2d5bf" />
      {q < 0 ? <g transform={t >= 0 && t < 8 ? `translate(${Math.sin(t * 3) * 8},0)` : undefined}>{panel}</g> : <>
        <g transform={`translate(${fall * 16},${Math.min(900, fall * fall * 1.7)}) rotate(${fall * 2.6})`} opacity={lerp(q, [20, 30], [1, 0])}><g clipPath="url(#bdA)">{panel}</g></g>
        <g transform={`translate(${-fall * 9},0) rotate(${Math.max(-86, -fall * fall * 0.45)} ${-w / 2} 0)`} opacity={lerp(q, [22, 34], [1, 0])}><g clipPath="url(#bdB)">{panel}</g></g>
        {fall < 5 ? <path d="M-400,-200 L400,-760" stroke="#fff" strokeWidth={34 - fall * 6} /> : null}
      </>}
      {t >= 0 && q < 0 ? <g transform={`translate(${lerp(t, [0, 3], [260, -30])},-560) rotate(-90)`}><g transform="scale(1.35)"><path d="M-20,0 L-16,-280 L0,-330 L16,-280 L20,0Z" fill="#dfe6ec" /><path d="M0,-20 V-300" stroke="#fff" strokeWidth={5} /></g></g> : null}
    </g>
  );
};
/** The floor polisher Milo rides. Seat height 0.17 people. at = the cord is tight. off = twang. */
const polisher: Art = ({ x, S, floor, frame, t, q }) => {
  const on = q < 0, j = on ? Math.sin(frame * 1.9) * 2.5 : 0, tight = t < 0 ? 0 : lerp(t, [0, 14], [0, 1]), y0 = floor - 60 * S;
  const cord = `M${x - 150 * S},${y0 - 20 * S} Q${x - 500 * S},${floor + (1 - tight) * 46 * S - tight * 70 * S + (tight ? Math.sin(frame * 2.4) * 5 * S : 0)} ${x - 1900 * S},${floor + (1 - tight) * 20 * S - tight * 110 * S}`;
  return (
    <g strokeLinejoin="round">
      {on ? <><path d={cord} fill="none" stroke={C.ink} strokeWidth={20 * S} /><path d={cord} fill="none" stroke={tight > 0.8 ? "#ff5a4f" : "#e8862e"} strokeWidth={10 * S} /></> : <path d={`M${x - 150 * S},${y0} q${-90 * S},${-150 * S * Math.exp(-q / 12) * Math.cos(q / 2)} ${-190 * S},${50 * S}`} fill="none" stroke="#e8862e" strokeWidth={12 * S} strokeLinecap="round" />}
      <g transform={`translate(${x + j * S},${floor}) scale(${S * 1.3})`} stroke={C.ink} strokeWidth={8}>
        <path d="M-90,-70 L-176,-262 M-204,-250 L-146,-282" strokeWidth={24} strokeLinecap="round" /><path d="M-90,-70 L-176,-262" stroke="#c4ccd3" strokeWidth={9} strokeLinecap="round" />
        <rect x={-130} y={-96} width={260} height={62} rx={20} fill="#ffd23f" /><rect x={-20} y={-84} width={110} height={26} rx={6} fill="#fff6e0" /><circle cx={-70} cy={-66} r={11} fill={on ? "#6dff9e" : "#c43a3a"} strokeWidth={5} />
        <rect x={-150} y={-36} width={300} height={26} rx={12} fill="#4b4f58" /><ellipse cy={-2} rx={168} ry={13} fill="#c43a3a" />
        {[0, 1, 2, 3, 4].map((i) => { const a = ((frame * 14 + i * 67) % 336) - 168; return <path key={i} d={`M${a},-10 v16`} stroke="#fff" strokeWidth={5} opacity={on ? 0.8 : 0} />; })}
      </g>
      {on ? [0, 1, 2].map((i) => { const k = ((frame + i * 9) % 27) / 27; return <circle key={i} cx={x - (200 + k * 160) * S} cy={floor - (20 + k * 60) * S} r={(10 + k * 16) * S} fill="none" stroke="#fff" strokeWidth={5 * S} opacity={1 - k} />; }) : null}
    </g>
  );
};
/** Glass case full of cups. at = something hits it and everything flies. */
const trophies: Art = ({ x, S, floor, t }) => {
  const cups = Array.from({ length: 9 }, (_, i) => ({ cx: -230 + (i % 3) * 230, cy: -640 + Math.floor(i / 3) * 235 }));
  return (
    <g transform={`translate(${x},${floor}) scale(${S})`} stroke={C.ink} strokeWidth={9} strokeLinejoin="round">
      <g transform={t >= 0 ? `rotate(${lerp(t, [0, 5, 10], [0, 9, 6])} 350 0)` : undefined}>
        <rect x={-370} y={-840} width={740} height={840} fill="#5a4030" /><rect x={-340} y={-810} width={680} height={740} fill="#3a2a22" />
        {[-560, -325, -90].map((y) => <rect key={y} x={-340} y={y} width={680} height={20} fill="#8a6647" />)}
        {t < 0 ? <rect x={-340} y={-810} width={680} height={740} fill="#cfeaff" opacity={0.16} /> : null}
      </g>
      {cups.map((c, i) => {
        if (t < 0) return <g key={i} transform={`translate(${c.cx},${c.cy + 16})`}><Cup /></g>;
        const vx = (random(`cx${i}`) - 0.62) * 34, vy = -20 - random(`cy${i}`) * 20, y = Math.min(-34, c.cy + vy * t + 1.5 * t * t), k = y >= -34 ? Math.min(t, 28) : t;
        return <g key={i} transform={`translate(${c.cx + vx * Math.min(k, 30)},${y}) rotate(${Math.min(k, 30) * (random(`cr${i}`) - 0.5) * 40})`}><Cup /></g>;
      })}
      {t >= 0 && t < 26 ? Array.from({ length: 22 }, (_, i) => { const a = random(`ga${i}`) * 6.28, v = 14 + random(`gv${i}`) * 26; return <path key={i} transform={`translate(${Math.cos(a) * v * t},${-400 + Math.sin(a) * v * t + 0.9 * t * t}) rotate(${t * 20 + i * 40})`} d="M0,-26 L18,16 L-16,10Z" fill="#dff3ff" strokeWidth={5} opacity={1 - t / 26} />; }) : null}
    </g>
  );
};

/* ---- the closet door, very close ---- */
/** Under the door: light, the shadow of two boots moving along keys [seconds, x]. at = a paper slides in. off = a pen follows it. */
const under_door: Art = ({ f, W, H, u, tall, frame, t, q }) => {
  const y = H * (tall ? 0.42 : 0.5), ks = f.keys ?? [[0, 0.5]], s = frame / 30;
  let i = ks.findIndex((k) => k[0] > s); if (i < 0) i = ks.length - 1;
  const a = ks[Math.max(0, i - 1)], b = ks[i], p = b[0] === a[0] ? 1 : Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])));
  const bx = (a[1] + (b[1] - a[1]) * p) * W, step = p > 0 && p < 1 ? Math.sin(s * 9) * 16 * u : 0;
  const px = lerp(t, [0, 12], [0, 1]), roll = lerp(q, [0, 26], [0, 1]);
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#3a332c" />
      <path d={`M0,${y} H${W} L${W * 1.1},${H} H${-W * 0.1}Z`} fill="#51483d" /><path d={`M${W * 0.06},${y} H${W * 0.94} L${W * 1.05},${H} H${-W * 0.05}Z`} fill="#f6d98f" opacity={0.42} />
      <rect y={-10} width={W} height={y - 44 * u} fill="#8a6647" stroke={C.ink} strokeWidth={9 * u} />
      {[0.16, 0.34, 0.52, 0.7, 0.88].map((k) => <path key={k} d={`M${W * k},0 V${y - 50 * u}`} stroke="#6e4e38" strokeWidth={9 * u} />)}
      <rect y={y - 40 * u} width={W} height={42 * u} fill="#ffe9ac" />
      {[-1, 1].map((k) => { const lift = Math.max(0, step * k) + (k > 0 && step === 0 ? Math.max(0, Math.sin(frame / 5)) * 9 * u : 0); return <g key={k} transform={`translate(${bx + k * 100 * u},${y - lift})`} stroke={C.ink} strokeWidth={8 * u}>
        <path d={`M${-62 * u},${lift + 24 * u} h${124 * u} l${46 * u},${H * 0.28} h${-216 * u}Z`} fill={C.ink} stroke="none" opacity={0.45} />
        <path d={`M${-58 * u},${-42 * u} V${-6 * u} q${-22 * u},${2 * u} ${-22 * u},${26 * u} v${10 * u} h${160 * u} v${-10 * u} q0,${-24 * u} ${-22 * u},${-26 * u} V${-42 * u}Z`} fill="#3d3654" /><path d={`M${-80 * u},${22 * u} h${160 * u}`} stroke="#d9b13c" strokeWidth={9 * u} /></g>; })}
      {t >= 0 ? <g transform={`translate(${W * 0.5},${y + (30 + 170 * px) * u}) scale(${u})`}><path d="M-190,-80 H190 L240,110 H-240Z" fill="#fff6e0" stroke={C.ink} strokeWidth={9} /><path d="M-130,-40 H130 M-150,0 H150 M-166,40 H60" stroke="#8d8570" strokeWidth={9} /><path d="M60,82 H190" stroke={C.ink} strokeWidth={7} /></g> : null}
      {q >= 0 ? <g transform={`translate(${W * (0.66 - 0.36 * roll)},${y + (40 + 330 * roll) * u}) rotate(${-roll * 640 + 14}) scale(${1.5 * u})`}><PropArt kind="pen" /></g> : null}
      <path d={`M${W * 0.02},${H + 20} V${y + 300 * u} q${20 * u},${-110 * u} ${130 * u},${-70 * u} q${150 * u},${30 * u} ${150 * u},${120 * u} V${H + 20}Z`} fill="#3a3f47" stroke={C.ink} strokeWidth={11 * u} />
    </g>
  );
};
/** The handle with a very small broom through it. at = it turns. off = the broom cracks. flag "crush" = the metal bends in someone's grip. */
const handle: Art = ({ f, W, H, u, tall, frame, t, q }) => {
  const turn = t < 0 ? 0 : lerp(t, [0, 45], [0, 26]) + Math.sin(frame / 2) * 1.2, crush = f.flag === "crush" ? lerp(t, [0, 40], [0, 1]) : 0, cy = H * (tall ? 0.38 : 0.44), k = u * 1.7;
  const crack = q >= 0;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width={W} height={H} fill="#8a6647" />
      {[-0.05, 0.2, 0.45, 0.7, 0.95].map((x) => <path key={x} d={`M${W * x},0 V${H}`} stroke="#6e4e38" strokeWidth={14 * u} />)}
      <Glow id="hg" x={W * 0.5} y={cy} r={760 * u} color="#ffd98a" strength={0.25} />
      <g transform={`translate(${W * 0.54 + (crush ? Math.sin(frame * 2) * 4 * u : 0)},${cy}) scale(${k})`} stroke={C.ink} strokeWidth={9}>
        <rect x={-70} y={-150} width={140} height={300} rx={22} fill="#9aa3ab" /><circle cy={-112} r={9} fill="#6c747b" /><circle cy={112} r={9} fill="#6c747b" />
        <g transform={`rotate(${-turn})`}>
          <path d={crush ? `M0,0 Q-90,${-60 * crush} -140,${20 * crush} T-290,${40 * crush}` : "M0,0 H-290"} strokeWidth={66} fill="none" /><path d={crush ? `M0,0 Q-90,${-60 * crush} -140,${20 * crush} T-290,${40 * crush}` : "M0,0 H-290"} stroke="#c4ccd3" strokeWidth={46} fill="none" />
          <circle r={46} fill="#c4ccd3" />
          {crush ? [0.3, 0.55, 0.8].map((z) => <path key={z} d={`M${-290 * z},${-28 + 20 * z * crush} l${10},${46 * crush}`} strokeWidth={7} opacity={crush} />) : null}
        </g>
        {f.flag === "crush" ? null : (() => { const L = -(0.54 * W) / k + 80, R = (0.46 * W) / k - 70, sag = `M${L - 200},66 L${L},66 Q-180,${66 + Math.tan(turn / 57.3) * 380} ${R},66 L${R + 200},66`, my = 66 + Math.tan(turn / 57.3) * 190; return <g>
          <path d={sag} strokeWidth={44} fill="none" /><path d={sag} strokeWidth={27} stroke="#d9a35c" fill="none" />
          {[L, R].map((h) => <g key={h}><path d={`M${h - 26},20 V100 H${h + 26} V20`} fill="none" strokeWidth={30} /><path d={`M${h - 26},20 V100 H${h + 26} V20`} fill="none" stroke="#9aa3ab" strokeWidth={14} /></g>)}
          {crack ? <g><path d={`M-200,${my - 26} l22,18 l-16,14 l26,16 l-10,16`} fill="none" stroke="#fff6e0" strokeWidth={15} /><path d={`M-200,${my - 26} l22,18 l-16,14 l26,16 l-10,16`} fill="none" strokeWidth={7} />{q < 16 ? [0, 1, 2, 3, 4].map((i) => <path key={i} d="M0,0 l22,-6" strokeWidth={8} transform={`translate(${-180 + Math.cos(i * 1.3) * q * 14},${my + Math.sin(i * 1.3) * q * 14 + q * q * 0.6}) rotate(${q * 20 + i * 60})`} stroke="#d9a35c" />) : null}</g> : null}
        </g>; })()}
      </g>
    </g>
  );
};
/** The hidden door shutting itself and turning back into plain wall. at = it slams. */
const door_vanish: Art = ({ x, S, floor, frame, t }) => {
  const open = t < 0 ? 1 : lerp(t, [0, 4], [1, 0]), gone = lerp(t, [12, 30], [0, 1]), w = 390;
  return (
    <g>
      <g opacity={1 - gone}><StaffDoor x={x} floor={floor - 14 * S} s={S} frame={frame} open={open} /></g>
      <g transform={`translate(${x},${floor - 14 * S}) scale(${S})`} opacity={gone}><rect x={-w / 2 - 4} y={-832} width={w + 8} height={832} fill="#5c6b5f" />{[-130, 0, 130].map((k) => <path key={k} d={`M${k},-832 V0`} stroke="#4d5a50" strokeWidth={6} />)}</g>
      {t > 10 && t < 40 ? <g transform={`translate(${x},${floor - 400 * S})`}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.28, d = (140 + (t - 10) * 13) * S; return <circle key={i} cx={Math.cos(a) * d * 0.7} cy={Math.sin(a) * d * 1.2} r={(24 - (t - 10) * 0.7) * S} fill="#d8fff4" opacity={0.8} />; })}</g> : null}
    </g>
  );
};

/* ---- dinner and the clock ---- */
/** Long table across the front; its top is 0.36 people high. */
const long_table: Art = ({ W, H, S, floor }) => {
  const y = floor - 245 * S;
  return (
    <g stroke={C.ink} strokeWidth={9 * S} strokeLinejoin="round">
      <path d={`M${W * 0.03},${y} H${W * 0.97} L${W},${y + 74 * S} H0Z`} fill="#fbf6ea" /><path d={`M0,${y + 74 * S} H${W} V${H + 20} H0Z`} fill="#dcd2bf" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${(W * (i + 0.5)) / 9},${y + 80 * S} q${20 * S},${120 * S} 0,${300 * S}`} fill="none" stroke="#c4b89f" />)}
      {[0.53, 0.63].map((k, i) => <g key={k} transform={`translate(${W * k},${y + 30 * S}) scale(${S})`}><rect x={-13} y={-130} width={26} height={130} fill="#fff6e0" /><path d="M-40,0 H40" strokeWidth={16} /><path d={`M0,-136 q-22,-30 ${3 * Math.sin(i * 2)},-62 q22,30 0,62Z`} fill="#ffb03a" /></g>)}
    </g>
  );
};
/** Punch clock. at = the card goes in, KA CHUNK. */
const punch: Art = ({ x, S, floor, frame, t }) => {
  const down = t < 0 ? 0 : lerp(t, [0, 6, 10, 18], [0, 1, 1, 0.35]), k = S * 1.7;
  return (
    <g transform={`translate(${x + (t > 5 && t < 12 ? Math.sin(t * 4) * 7 * S : 0)},${floor - 430 * S}) scale(${k})`} stroke={C.ink} strokeWidth={6} strokeLinejoin="round">
      <g transform={`translate(0,${-150 + down * 96})`}><rect x={-46} y={-96} width={92} height={130} fill="#f7edcf" /><text {...txt} y={-60} fontSize={26}>MILO</text><path d="M-34,-48 H34 M-34,-10 H34 M-34,6 H34" stroke="#b7a67c" strokeWidth={4} /><text {...txt} y={-20} fontSize={15} fill="#c4262f">WEDNESDAY</text></g>
      <rect x={-104} y={-80} width={208} height={236} rx={16} fill="#56636a" /><rect x={-64} y={-86} width={128} height={18} rx={8} fill="#17131f" />
      <circle cy={34} r={62} fill="#f4f0e2" /><path d={`M0,34 L${30 * Math.sin(frame / 60)},${34 - 30 * Math.cos(frame / 60)} M0,34 V-10`} strokeWidth={8} strokeLinecap="round" />
      <circle cx={-76} cy={128} r={8} fill={t > 5 ? "#6dff9e" : "#c43a3a"} strokeWidth={4} />
    </g>
  );
};
/** Warm window light and night outside, for one lit thing in a dark room. */
const night: Art = ({ f, x, W, H, u }) => <g><rect width={W} height={H} fill="#141a3a" opacity={0.5} /><Glow id="nightGlow" x={x} y={(f.y ?? 0.5) * H} r={560 * u} color="#ffd28a" strength={0.5} /></g>;
const dim: Art = ({ f, W, H }) => <rect width={W} height={H} fill="#02090b" opacity={f.scale ?? 0.5} />;
/** Choosing day: light coming down on someone. flag "secret" = something bright is up there, too bright to make out. */
const beam: Art = ({ f, x, W, H, S, floor, frame, t }) => {
  if (t < 0) return null;
  const o = lerp(t, [0, 12], [0, 1]), sway = Math.sin(frame / 14) * 8 * S, top = -40, w = 210 * S;
  return (
    <g opacity={o}>
      <defs><linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe0" stopOpacity={0.95} /><stop offset="1" stopColor="#ffe89a" stopOpacity={0.35} /></linearGradient></defs>
      <path d={`M${x - w * 0.55 + sway},${top} H${x + w * 0.55 + sway} L${x + w * 1.35},${floor + 20 * S} H${x - w * 1.35}Z`} fill="url(#beamG)" />
      <ellipse cx={x} cy={floor + 20 * S} rx={w * 1.35} ry={34 * S} fill="#fff3b8" opacity={0.75} />
      {Array.from({ length: 16 }, (_, i) => { const p = ((frame / 70 + random(`bp${i}`)) % 1); return <circle key={i} cx={x + (random(`bx${i}`) - 0.5) * w * 1.7} cy={p * floor} r={(5 + random(`br${i}`) * 7) * S} fill="#fff" opacity={0.85 * Math.sin(p * Math.PI)} />; })}
      {f.flag === "secret" ? <g transform={`translate(${x},${H * 0.09})`}><Glow id="beamGlow" x={0} y={0} r={420 * S} color="#ffffff" strength={1} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0,${-70 * S} L${10 * S},${-(190 + 30 * Math.sin(frame / 5 + i * 2)) * S} L${-10 * S},${-(190 + 30 * Math.sin(frame / 5 + i * 2)) * S}Z`} transform={`rotate(${i * 30 + frame * 0.6})`} fill="#fff" opacity={0.8} />)}<circle r={92 * S} fill="#fff" /></g> : null}
    </g>
  );
};
const pit_red: Art = ({ x, W, H, floor, S }) => <g stroke={C.ink} strokeWidth={8 * S}><path d={`M${x},${floor + 10 * S} H${W + 20} V${H + 20} H${x - 60 * S}Z`} fill="#a3182c" /><path d={`M${x + 70 * S},${floor + 90 * S} H${W + 20} V${H + 20} H${x + 30 * S}Z`} fill="#4a0a18" /></g>;

export const ART: Record<string, Art> = { goat_peek, two_k, hand, skill_sign, skill_word, new_skill, hook, wet, freeze, move, stage, painting, frame_gold, goose, note, counter, hole, statue, big_door, polisher, trophies, under_door, handle, door_vanish, long_table, punch, night, dim, beam, pit_red };
