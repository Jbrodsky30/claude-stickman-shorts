import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction, useCurrentFrame } from "remotion";
import { C, FONT } from "../kit/style";
import { clamp, ez, flail, mix, noise, P, pick, poses, ring, rnd, run, val } from "./motion";
import { OPENING, TAIL } from "./openingCues";
import { clean, layoutShots, type Shot, type Word, wordAt } from "./time";
import { type Face, LOOK, handAt, NameTag, Toon } from "./Toon";
import { Beast, BigHand, Bucket, Burst, Camera, type CamState, Defs, Dust, Flash, Glow, Grad, H, Hall, INK, Layer, LightShield, LightSword, Mop, Mouth, Puff, quake, RockSide, Sandwich, shade, SlabDoor, st, Stone, Streaks, Tunnel, W } from "./world";

/** What each picture gets: t = seconds since its cut, w("word") = when that word is said in it, len, T = whole video time, talk = how open a mouth is. */
interface S { t: number; w: (k: string) => number; len: number; T: number; talk: number }
const wind = { flap: 1 };
const FALL: Face = { eye: "wide", mouth: "scream", brow: 1, gx: 0.1, gy: -0.6, open: 0.8 };
const spinMop = (t: number, x: number, y: number, s = 1, v = 260) => <g transform={`translate(${x},${y}) rotate(${t * v}) scale(${s}) translate(0,-250)`}><Mop len={400} sway={20} /></g>;

/** Same picture opens and closes the video, so it loops. */
const FallUp: React.FC<{ t: number; k: number; scream?: number }> = ({ t, k, scream = 0.6 }) => {
  const y = mix(700, 960, clamp(k)), s = mix(0.5, 1.3, clamp(k));
  return <>
    <Layer d={0.8}><Tunnel t={t} cx={560} cy={430} v={7} hole={150} near="#3a2a68" far="#c47a90" />
      <ellipse cx={560} cy={430} rx={176} ry={150} fill="#ffe9b8" stroke={INK} strokeWidth={8} /><Glow x={560} y={430} r={640} c="#ffcf8a" o={0.8} />
      <g transform={`translate(500,528) scale(${mix(0.17, 0.11, clamp(k))})`}><Toon x={-260} y={0} pose={P({ aF: 0.5, eF: 0.9, aB: -0.4, eB: -0.8 })} face={{ eye: "dot", mouth: "flat" }} look={LOOK.captain} flap={0.6} t={t} dark={0.75} /><Toon x={420} y={40} f={-1} pose={P({ lean: 0.5, aF: 1.5, aB: 1.2, hy: 60, lF: 1, kF: 1.7 })} face={{ eye: "wide", mouth: "scream" }} look={LOOK.june} flap={0.6} t={t} dark={0.55} /></g>
    </Layer>
    <Streaks t={t} v={-4200} n={12} c="#ffd9c0" o={0.3} />
    {spinMop(t, 250 - 40 * k, y - 90 + noise(t * 2, 2) * 30, s * 0.62)}
    <Toon x={600 + noise(t * 1.6, 1) * 26} y={y + 330 * s} s={s} pose={P({ ...flail(t), rot: -16 + noise(t * 1.4, 4) * 16 })} face={{ ...FALL, open: scream }} look={LOOK.milo} tagLift={0.5 + noise(t * 7, 6) * 0.4} light={{ from: 1, rim: "#ffcf9a", shade: 0.42 }} t={t} {...wind} />
  </>;
};
const POWERS = ["#ff5a4e", "#4fc3ff", "#7dff8a", "#ffd23f", "#c98bff", "#ff8ad0", "#5fffe0"];
const Fall = ({ t, w, T }: S) => {
  const e = w("everyone");
  return <Camera t={t} cam={{ x: W / 2, y: H / 2, z: val(t, [[0, 1.16], [0, 1, "slow"], [e, 1.05, "snap"]]), r: noise(t * 0.8, 2) * 2.4, shake: 7 + quake(t, 0, 34) }}>
    <FallUp t={T + 0.4} k={1} scream={0.35 + 0.5 * Math.abs(noise(t * 5, 1))} />
    {POWERS.map((c, i) => { const a = e - 0.12 + i * 0.045, up = ez(t, a, "pop"), on = clamp((t - a - 0.12) / 0.08); const x = [70, 236, 398, 560, 716, 872, 1030][i], y = 1990 - up * (380 + rnd(i * 5) * 130 + (i % 2) * 70) + Math.sin(t * 3 + i) * 8; return up > 0 ? <g key={i}><g transform={`translate(${x},${y}) rotate(${(i - 3) * 5}) scale(0.72)`}><BigHand skin={shade("#3a2a55", c, 0.45 * on)} sleeve="#1a1230" /></g><Glow x={x} y={y - 70} r={290 * on * (0.92 + 0.08 * Math.sin(t * 20 + i))} c={c} o={1} /><circle cx={x} cy={y - 78} r={34 * on} fill="#fff" opacity={0.9} /></g> : null; })}
  </Camera>;
};
const Hand = ({ t, w }: S) => {
  const me = w("me");
  const curl = val(t, [[0, 0.15], [0.02, 0, "snap"], [me + 0.05, 0.42, "ease"]]);
  const sput = t > me - 0.32 && t < me ? 0.5 + 0.5 * Math.sin(t * 90) : 0;
  return <Camera t={t} cam={{ x: W / 2, y: H / 2, z: 1.02 + 0.09 * ez(t, me, "snap") + t * 0.03, r: -5 + noise(t, 3) * 2, shake: 5 + quake(t, me, 14) }}>
    <Layer d={0.5}><Tunnel t={t + 3} cx={540} cy={560} v={6} hole={230} near="#3a2a68" far="#c47a90" /><ellipse cx={540} cy={560} rx={262} ry={236} fill="#ffe9b8" stroke={INK} strokeWidth={8} /><Glow x={540} y={560} r={900} c="#ffcf8a" o={0.75} /></Layer>
    <Streaks t={t} v={-4200} n={8} c="#ffd9c0" o={0.25} seed={5} />
    <Layer><g transform={`translate(${540 + noise(t * 5, 1) * 14},${mix(1330, 940, ez(t, 0, "snap", 0.3))}) scale(1.36) rotate(4)`}><g transform="translate(14,10)" opacity={0.35}><BigHand skin="#120a24" sleeve="#120a24" curl={curl} /></g><BigHand skin={shade("#ffe0c2", "#8c7f98", 0.32 * ez(t, me, "ease"))} curl={curl} /></g>
      <Glow x={540} y={930} r={300 * sput} c="#ffffff" o={0.8 * sput} />
      {[0, 1, 2, 3].map((i) => <g key={`o${i}`}><g transform={`translate(${[60, 200, 900, 1040][i]},${[1500, 1690, 1660, 1470][i] + Math.sin(t * 4 + i) * 8}) rotate(${[10, 4, -5, -11][i]}) scale(0.74)`}><BigHand skin={shade("#3a2a55", POWERS[i + 1], 0.45)} sleeve="#1a1230" /></g><Glow x={[60, 200, 900, 1040][i]} y={[1420, 1610, 1580, 1390][i]} r={330} c={POWERS[i + 1]} o={0.95} /></g>)}
      {t > me ? [0, 1, 2].map((i) => { const q = clamp((t - me) / 0.6); return <circle key={i} cx={540 + (i - 1) * 60 + Math.sin(t * 6 + i) * 20} cy={800 - q * (300 + i * 70)} r={(56 + i * 16) * (0.4 + q)} fill="#b9b3c6" stroke={INK} strokeWidth={6} opacity={0.75 * (1 - q)} />; }) : null}</Layer>
  </Camera>;
};
const Tag = ({ t, w }: S) => {
  const j = w("janitor");
  const flip = val(t, [[0, 0.12], [0.1, 0.3, "ease"], [j - 0.14, -0.2, "in", 0.12], [j - 0.03, 1, "pop"]]);
  const wob = ring(t, j, 4, 5) * 9;
  return <Camera t={t} cam={{ x: W / 2, y: H / 2 + 300, z: 1 + 0.12 * ez(t, j - 0.03, "snap") + t * 0.03, r: 7 + noise(t * 1.1, 2) * 3, shake: 8 + quake(t, j, 26) }}>
    <Layer d={0.5}><Tunnel t={t + 5} cx={600} cy={380} v={6} hole={170} near="#3a2a68" far="#c47a90" /><ellipse cx={600} cy={380} rx={196} ry={172} fill="#ffe9b8" stroke={INK} strokeWidth={8} /><Glow x={600} y={380} r={700} c="#ffcf8a" o={0.7} /></Layer>
    <Streaks t={t} v={-4600} n={12} c="#ffd9c0" o={0.3} seed={2} />
    <Layer><Toon x={500} y={2540} s={3.1} pose={P({ ...flail(t, 1.7), lean: 0.04, aF: 2.3 + noise(t * 4, 1) * 0.2, aB: -2.2 + noise(t * 4, 2) * 0.2 })} face={{ eye: "wide", mouth: "wobble", brow: 1, gx: 0.2, gy: pick(t, [[0, -0.5], [j - 0.1, 1]]) }} look={{ ...LOOK.milo, tag: undefined }} light={{ from: 1, rim: "#ffcf9a", shade: 0.4 }} t={t} />
      <g transform={`translate(520,1475) rotate(${-5 + wob}) scale(${5.6 * (flip > 0.6 ? 1 : 0.94)},${5.6 * flip}) translate(0,0)`}>{flip > 0 ? <NameTag name="MILO" /> : <rect x={-46} y={-30} width={92} height={62} rx={7} fill="#d8cfba" stroke={INK} strokeWidth={6} />}</g>
    </Layer>
  </Camera>;
};
const shaft = (scroll: number, c1 = "#33245a", c2 = "#241942") => <><Layer d={0.4}><Grad stops={[[0.3, "#8d567f"], [0.5, "#5b3a72"], [0.72, "#2c1c4c"]]} /><RockSide side={-1} edge={250} c="#4d3474" hi="#6a4a8c" scroll={scroll * 0.5} seed={3} /><RockSide side={1} edge={840} c="#4d3474" hi="#6a4a8c" scroll={scroll * 0.5} seed={4} /></Layer>
  <Layer><RockSide side={-1} edge={120} c={c1} hi="#4b3780" scroll={scroll} seed={1} /><RockSide side={1} edge={965} c={c2} hi="#40306c" scroll={scroll} seed={2} /></Layer></>;
const Drop = ({ t, w, len }: S) => {
  const f = w("falling"), k = t / len;
  const depth = Math.min(300, Math.round(300 * ez(t, f - 0.1, "ease", len - f)));
  const y = mix(560, 980, ez(t, 0, "ease", len));
  return <Camera t={t} cam={{ x: W / 2, y: H / 2, z: 1.03, r: -3 + k * 3, shake: 6 }}>
    {shaft(t * 3300)}
    <Streaks t={t} v={5200} n={18} c="#e6d2ff" o={0.4} w={9} />
    {[0.13, 0.08].map((d, i) => <g key={i} opacity={0.16 + i * 0.12}><Toon x={560} y={y + 250 - (3 - i) * 74} s={0.78} pose={P({ ...flail(t - d), rot: 20 + 330 * (k - d) })} face={FALL} look={{ ...LOOK.milo, tag: undefined }} dark={0.5} /></g>)}
    {spinMop(t, 330, y - 200, 0.5, 420)}
    <Toon x={560} y={y + 250} s={0.86} pose={P({ ...flail(t), rot: 20 + 330 * k })} face={{ ...FALL, open: 1 }} look={LOOK.milo} light={{ from: 1, rim: "#ffcf9a" }} t={t} />
    <g transform={`translate(880,300)`}><rect x={-135} y={-74} width={270} height={132} rx={22} fill="#150d28" stroke="#ff8a5c" strokeWidth={7} /><text textAnchor="middle" y={26} fontFamily={FONT.caption} fontWeight={900} fontSize={82} fill="#ff8a5c">{depth}<tspan fontSize={44}> FT</tspan></text></g>
  </Camera>;
};
const Maw = ({ t, w }: S) => {
  const m = w("mouth"), o = val(t, [[0, 0.02], [m - 0.2, 0.09, "ease", 0.15], [m - 0.02, 1, "pop"]]);
  const y = mix(60, 760, ez(t, 0, "ease", m + 0.35)) + 150 * ez(t, m + 0.1, "in", 0.7);
  return <Camera t={t} cam={{ x: W / 2, y: val(t, [[0, 900], [0, 1190, "ease", m]]), z: val(t, [[0, 1], [m - 0.02, 1.13, "snap"], [m + 0.2, 1.25, "slow"]]), r: val(t, [[0, 0], [m, 3, "snap"]]), shake: quake(t, m - 0.3, 12, 1) + quake(t, m, 60, 4) }}>
    {shaft(500 + 250 * t)}
    <Layer><Grad y={1500} h={1500} stops={[[0, "#24143c"], [0.4, "#0d0618"]]} />
      <path d="M-300,1560 Q160,1440 540,1450 Q920,1440 1400,1560 V2700 H-300Z" fill="#3a1f3f" {...st} strokeWidth={13} />
      <g transform="translate(540,1590)"><Mouth open={o} t={t} w={430} /></g>
      <Glow x={540} y={1500} r={900} c="#ff5a36" o={0.75 * clamp(o)} />
      {o > 0.5 ? Array.from({ length: 9 }, (_, i) => { const q = clamp((t - m) / 0.8 - rnd(i) * 0.2); return <circle key={i} cx={540 + (rnd(i * 3) - 0.5) * 760 * (1 + q)} cy={1500 - Math.sin(q * Math.PI) * (300 + rnd(i) * 400)} r={16 + rnd(i * 7) * 22} fill="#5b3a72" {...st} strokeWidth={6} />; }) : null}</Layer>
    <Streaks t={t} v={-3000} n={7} c="#ffd0b0" o={0.25} />
    <Toon x={540 + noise(t * 3, 1) * 20} y={y + 230} s={0.74} pose={P({ ...flail(t, 3), rot: 172 + noise(t * 3, 5) * 20 })} face={{ ...FALL, open: 1, gy: 0.8 }} look={LOOK.milo} light={{ from: 1, rim: o > 0.5 ? "#ff8a4e" : "#ffcf9a" }} t={t} />
    <Flash t={t} at={m - 0.01} c="#ffb27a" o={0.5} />
  </Camera>;
};
const Scream = ({ t, w }: S) => {
  const j = w("june");
  const p = poses(t, [[0, { lean: 0.2, aF: 0.9, eF: 0.5, aB: 0.9, hy: 96, lF: 1.2, kF: 2.1, lB: 0.1, kB: 1.6, head: -0.05 }], [0.03, { lean: 0.62, aF: 1.15, eF: -0.25, aB: 0.35, eB: 0.35, hy: 108, lF: 1.3, kF: 2.2, lB: 0, kB: 1.6, head: -0.3 }, "snap"], [j - 0.06, { lean: 0.8, aF: 0.98, eF: -0.05, aB: 0.3, eB: 0.3, hy: 112, lF: 1.3, kF: 2.2, lB: 0, kB: 1.6, head: -0.42 }, "pop"]]);
  const o = 0.65 + 0.35 * Math.abs(noise(t * 9, 2));
  return <Camera t={t} cam={{ x: val(t, [[0, 540], [j - 0.05, 560, "snap"]]), y: 960, z: 1 + t * 0.035 + 0.13 * ez(t, j - 0.05, "snap"), r: -6, shake: 7 }}>
    <Layer d={0.3}><Grad stops={[[0.3, "#ffcf8f"], [0.52, "#d97f7b"], [0.7, "#6b3f78"]]} /><Glow x={620} y={560} r={900} c="#fff0c4" o={0.8} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M620,520 L${Math.cos(i * 0.7 + t * 0.1) * 2400 + 620},${Math.sin(i * 0.7 + t * 0.1) * 2400 + 520} L${Math.cos(i * 0.7 + 0.24 + t * 0.1) * 2400 + 620},${Math.sin(i * 0.7 + 0.24 + t * 0.1) * 2400 + 520}Z`} fill="#fff3cf" opacity={0.18} />)}</Layer>
    <Layer d={0.7}><Toon x={225} y={1290} s={0.98} f={-1} pose={P({ aF: 0.15, aB: -0.2, lF: 0.3 * Math.sin(t * 6), lB: -0.3 * Math.sin(t * 6) })} face={{ eye: "dot", mouth: "flat" }} look={LOOK.captain} back flap={0.55} t={t} dark={0.62} light={{ from: 1, rim: "#ffd9a0" }} /></Layer>
    <Layer><path d="M-400,1250 L330,1262 L520,1240 L700,1268 L860,1250 L905,1330 L840,1420 L880,1540 L800,1680 L830,2000 L760,2900 H-400Z" fill="#46305f" {...st} strokeWidth={14} /><path d="M-400,1250 L330,1262 L520,1240 L700,1268 L860,1250 L890,1300 L700,1322 L520,1296 L320,1318 L-400,1306Z" fill="#ffc78a" opacity={0.75} /><path d="M160,1420 l130,-30 l70,60 l-40,90 l-150,-10Z M520,1580 l110,-20 l50,70 l-90,60Z" fill="#6a4a8c" opacity={0.6} />
      <Toon x={560} y={1262} s={1.42} pose={p} face={{ eye: pick(t, [[0, "hurt"], [0.35, "wide"]]), mouth: "scream", brow: 1.3, gx: 0.9, gy: 0.35, open: 0.5 + o * 0.7, tear: true }} look={LOOK.june} t={t} flap={0.9} light={{ from: -1, rim: "#fff0c4", shade: 0.3 }} />
      {[0, 1, 2, 3].map((i) => { const q = (t * 1.6 + i / 4) % 1; return <path key={i} d={`M${880 - i * 40},${1270 + q * q * 1100} l22,-12 l14,22 l-20,16Z`} fill="#6a4a8c" {...st} strokeWidth={5} />; })}</Layer>
  </Camera>;
};
const lunchSet = (t: number, cold: number) => <>
  <Layer d={0.4}><Grad stops={[[0.3, shade("#ffb45e", "#5f6b8a", cold)], [0.55, shade("#ff8a5c", "#4b5573", cold)], [0.72, shade("#a84a5e", "#333a57", cold)]]} />
    <rect x={250} y={260} width={620} height={760} fill={shade("#ffe3a0", "#8c9ab8", cold)} {...st} strokeWidth={14} /><circle cx={620} cy={720} r={150} fill={shade("#fff6d8", "#a9b5cc", cold)} /><path d="M250,860 L330,740 L390,800 L470,680 L540,800 L640,760 L700,840 L780,720 L870,850 V1020 H250Z" fill={shade("#c9695a", "#566080", cold)} {...st} /><path d="M560,260 V1020 M250,640 H870" stroke={INK} strokeWidth={16} /><path d="M250,1020 L870,1020 L1180,2100 L60,2100Z" fill="#fff3c0" opacity={0.2 * (1 - cold)} /></Layer>
  <Layer><Grad y={1370} h={1200} stops={[[0, shade("#8a4550", "#3a4160", cold)], [0.4, shade("#4a2438", "#1e2338", cold)]]} /><path d="M-900,1370 H2000" stroke={INK} strokeWidth={10} />
    <g transform="translate(940,1400) rotate(9) translate(0,-560)"><Mop len={420} /></g></Layer>
</>;
const Lunch = ({ t, w }: S) => {
  const b = w("friend"), n = w("four");
  const sit = { hy: 98, lF: 1.35, kF: 1.35, lB: 1.2, kB: 1.25 };
  const mb = poses(t, [[0, { ...sit, aF: 0.9, eF: 1.3, lean: 0.02 }], [b - 0.1, { ...sit, aF: 1.35, eF: 1.35, lean: 0.12, head: 0.1 }, "snap"], [b + 0.45, { ...sit, aF: 0.9, eF: 1.3, lean: -0.05, head: -0.05 }, "ease"]]);
  const jp = poses(t, [[0, { ...sit, aF: 0.9, eF: 1.2, head: 0.1 }], [0.15, { ...sit, aF: 1.3, eF: 0.55, lean: 0.12 }, "snap"], [b + 0.1, { ...sit, aF: 0.8, eF: 1.2, lean: -0.1, head: -0.18 }, "snap"]]);
  const laugh = Math.abs(Math.sin(t * 13)) * 7;
  return <Camera t={t} cam={{ x: W / 2, y: H / 2 + 40, z: 1.02 + t * 0.045 }}>
    {lunchSet(t, 0)}
    <Layer><g transform="translate(330,1450)"><Bucket s={1.35} /></g><g transform="translate(745,1450)"><Bucket s={1.35} /></g>
      <Toon x={330} y={1480 + (t > b + 0.45 ? laugh : 0)} s={1.12} pose={mb} face={pick<Face>(t, [[0, { eye: "dot", mouth: "smile", gx: 0.9 }], [b - 0.08, { eye: "shut", mouth: "scream", open: 0.3, gx: 0.6 }], [b + 0.12, { eye: "happy", mouth: "smile", gx: 0.8 }]])} look={LOOK.milo} light={{ from: 1, rim: "#ffe9a8", shade: 0.26 }} holdF={<g transform="translate(6,34) rotate(118)"><Sandwich s={0.95} /></g>} t={t} />
      <Toon x={760} y={1480 + (t > b + 0.1 ? laugh : 0)} f={-1} s={1.12} pose={jp} face={pick<Face>(t, [[0, { eye: "dot", mouth: "smile", gx: 0.9 }], [b + 0.1, { eye: "happy", mouth: "scream", open: 0.35, gx: 0.8 }], [n, { eye: "happy", mouth: "grin", gx: 0.8 }]])} look={LOOK.june} light={{ from: -1, rim: "#ffe9a8", shade: 0.26 }} holdF={<g transform="translate(6,34) rotate(118)"><Sandwich s={0.95} /></g>} t={t} /></Layer>
    <Dust t={t} c="#fff0c0" n={22} />
    <Flash t={t} at={0} c="#ffe2a8" len={0.22} />
  </Camera>;
};
const Blank = ({ t, w }: S) => {
  const q = w("who"), k = ez(t, q - 0.05, "ease", 0.3), sit = { hy: 98, lF: 1.35, kF: 1.35, lB: 1.2, kB: 1.25 };
  return <Camera t={t} cam={{ x: val(t, [[0, 540], [0, 590, "slow"]]), y: 900, z: val(t, [[0, 1.12], [0, 1.28, "slow"], [q - 0.05, 1.42, "snap"]]), shake: quake(t, q, 8) }}>
    {lunchSet(t, k)}
    <Layer><g transform="translate(330,1450)"><Bucket s={1.35} /></g><g transform="translate(745,1450)"><Bucket s={1.35} /></g>
      <Toon x={330} y={1480} s={1.12} pose={poses(t, [[0, { ...sit, aF: 0.9, eF: 1.3 }], [q + 0.05, { ...sit, aF: 0.5, eF: 0.9, lean: -0.08, head: -0.08 }, "snap"]])} face={pick<Face>(t, [[0, { eye: "dot", mouth: "smile", gx: 0.9 }], [q + 0.12, { eye: "wide", mouth: "wobble", brow: 1, gx: 1 }]])} look={LOOK.milo} tagFade={ez(t, q, "slow", 0.45)} light={{ from: 1, rim: k > 0.5 ? "#b9c6e6" : "#ffe9a8", shade: 0.3 }} t={t} holdF={<g transform="translate(6,34) rotate(118)"><Sandwich s={0.95} /></g>} />
      <Toon x={760} y={1480} f={-1} s={1.12} pose={poses(t, [[0, { ...sit, aF: 0.8, eF: 1.2, head: -0.1 }], [q - 0.05, { ...sit, aF: 0.35, eF: 0.8, lean: -0.1, head: 0.02 }, "ease"]])} face={pick<Face>(t, [[0, { eye: "happy", mouth: "smile", gx: 0.8 }], [q - 0.14, { eye: "shut", mouth: "flat", gx: 0.8 }], [q, { eye: "dot", mouth: "flat", gx: 0.75, brow: 0, browY: 0.7 }]])} look={LOOK.june} light={{ from: -1, rim: k > 0.5 ? "#b9c6e6" : "#ffe9a8", shade: 0.3 }} t={t} /></Layer>
    <Dust t={t * (1 - k * 0.8)} c={k > 0.5 ? "#c9d3ea" : "#fff0c0"} n={22} />
  </Camera>;
};
const stoneHall = (t: number, lit = 1) => <Hall t={t} wall="#4a5fa0" dark="#1c2148" floor="#3a4684" lit={lit} floorY={1380} warm="#ffb14a" />;
const kids = [LOOK.kid, LOOK.archer, LOOK.mage, LOOK.brute, LOOK.healer];
const StoneShot = ({ t, w }: S) => {
  const a = w("sixteen"), h = w("hand"), s = w("stone");
  const g = val(t, [[0, 0.25], [s - 0.02, 1, "snap"]]);
  return <Camera t={t} cam={{ x: val(t, [[0, 400], [0, 560, "slow", s]]), y: val(t, [[0, 960], [h, 930, "ease"]]), z: val(t, [[0, 1.02], [h - 0.1, 1.22, "ease", 0.6], [s, 1.32, "snap"]]), shake: quake(t, s, 18) }}>
    {stoneHall(t)}
    <Layer><g transform="translate(800,1400)"><Stone g={g} t={t} /></g>
      {[3, 2, 1].map((i) => <Toon key={i} x={400 - i * 170 + 30 * ez(t, a, "snap")} y={1420 + i * 6} s={0.96} pose={P({ hy: -Math.abs(Math.sin((t * 2 + i * 0.3) * Math.PI)) * 5, head: Math.sin(t * 3 + i) * 0.05 })} face={{ eye: t > s ? "wide" : "dot", mouth: t > s ? "o" : i === 2 ? "wobble" : "smile", brow: i === 2 ? 1 : 0, gx: 0.9, sweat: i === 2 }} look={kids[i]} shadow={0.4} light={{ from: 1, rim: "#9ff0ff" }} t={t} />)}
      <Toon x={val(t, [[0, 380], [a - 0.1, 505, "ease", 0.5]])} y={1430} s={1.06} pose={poses(t, [[0, {}], [a - 0.1, { lean: 0.1, lF: 0.3, lB: -0.35 }, "ease"], [h, { aF: 2.0, eF: 0.2, lean: -0.1, head: -0.15 }, "snap"], [s - 0.07, { aF: 1.75, eF: -0.1, lean: 0.2, lB: -0.3, head: -0.1 }, "snap"]])} face={pick<Face>(t, [[0, { eye: "dot", mouth: "wobble", brow: 1, gx: 1, gy: -0.3 }], [s, { eye: "wide", mouth: "scream", open: 0.6, gx: 1, gy: -0.4 }]])} look={LOOK.kid} shadow={0.4} glowHand={t > s ? "#7fe9ff" : undefined} light={{ from: 1, rim: "#9ff0ff" }} t={t} /></Layer>
    <Dust t={t} c="#aef3ff" /><Flash t={t} at={s} c="#c9f7ff" o={0.45} />
  </Camera>;
};
const Sword = ({ t, w }: S) => {
  const s = w("sword"), dn = ez(t, s - 0.1, "in", 0.1), k = { ...LOOK.captain, goatee: undefined };
  const cower = (i: number) => poses(t, [[0, {}], [s, { lean: -0.35, aF: 2.3, eF: 0.8, aB: 2.1, eB: 0.7, hy: 40, lF: 0.6, kF: 1.2, lB: -0.2, kB: 0.8, head: -0.2 }, "pop", 0.25 + i * 0.03]]);
  return <Camera t={t} cam={{ x: 540, y: val(t, [[0, 1000], [s - 0.35, 820, "ease"], [s, 960, "snap"]]), z: val(t, [[0, 1.22], [s - 0.02, 1, "snap"]]), r: val(t, [[0, 3], [s, -3, "snap"]]), shake: quake(t, s, 60, 6) }}>
    {stoneHall(t)}
    <Layer><g transform="translate(930,1400)"><Stone g={t > 0.1 ? 0.8 : 0.4} c="#ffd257" t={t} /></g>
      <Toon x={150} y={1430} s={0.95} pose={cower(0)} face={{ eye: t > s ? "wide" : "dot", mouth: t > s ? "scream" : "flat", open: 0.5, gx: 0.9, gy: -0.5 }} look={kids[1]} shadow={0.4} t={t} />
      {t > s - 0.14 ? <g transform={`translate(330,${mix(-1500, 330, dn)}) rotate(180) scale(${1},${1 + 0.25 * (1 - dn)})`}><LightSword len={1180} w={330} /></g> : null}
      {t > s - 0.14 ? <Glow x={330} y={900} r={900} ry={1300} c="#ffcf4a" o={0.7} /> : null}
      <Toon x={650} y={1440} s={1.2} f={t > s ? -1 : 1} pose={poses(t, [[0, { aF: 1.7, eF: 0, lean: 0.12 }], [s - 0.22, { aF: 2.8, eF: 0.2, lean: -0.12, aB: -0.5 }, "snap"], [s, { aF: 1.45, eF: 0.05, lean: 0.02, aB: -0.6, eB: -0.9, lF: 0.3, lB: -0.3 }, "snap"]])} face={pick<Face>(t, [[0, { eye: "dot", mouth: "flat", gx: 0.9, brow: -0.5 }], [s, { eye: "tired", mouth: "smirk", gx: 0.8, brow: -0.6 }]])} look={k} shadow={0.4} flap={0.3 + quake(t, s, 0.8, 3)} t={t} light={{ from: -1, rim: "#ffe28a" }} />
      <Puff x={330} y={1470} t={t} at={s} s={2.4} n={9} /><Burst x={330} y={1440} t={t} at={s} r={460} /></Layer>
    <Flash t={t} at={s - 0.01} c="#fff3c0" />
  </Camera>;
};
const Door = ({ t, w }: S) => {
  const d = w("door"), k = clamp(t / d), hit = ring(t, d, 5, 6), turn = t > d + 0.3;
  const y = mix(1660, 1470, k), sc = mix(1.5, 1.2, k), x = 540 + (t > d ? -hit * 10 : 0), by = y - 290 * sc + hit * 16;
  return <Camera t={t} cam={{ x: 540, y: 950, z: 1 + 0.12 * ez(t, d, "snap"), shake: quake(t, d, 50, 7) }}>
    <Hall t={t} wall="#7a5a86" dark="#2a1b3d" floor="#5c4168" floorY={1400} />
    <Layer><g transform="translate(540,1420)"><path d="M-200,0 V-700 Q0,-900 200,-700 V0Z" fill="#fff0c0" {...st} strokeWidth={15} /><path d="M-270,0 V-720 Q0,-1000 270,-720 V0 H200 V-700 Q0,-900 -200,-700 V0Z" fill="#8a76a8" {...st} strokeWidth={13} /></g><Glow x={540} y={1000} r={620} c="#ffe2a0" o={0.55} />
      <Toon x={x} y={y} s={sc} back={!turn} pose={t < d ? P({ ...run(t * 1.7, 0.32), aF: 1.3, eF: 0.3, aB: -1.3, eB: -0.3, lean: 0 }) : poses(t, [[d, { aF: 1.3, eF: 0.3, aB: -1.3, eB: -0.3 }], [d, { aF: 1.5, eF: 0.4, aB: -1.5, eB: -0.4, sq: 0.9 }, "hit"], [d + 0.1, { aF: 1.3, eF: 0.3, aB: -1.3, eB: -0.3 }, "pop"]])} face={{ eye: "dot", mouth: "flat", gx: 0, browY: 0.5 }} look={{ ...LOOK.captain, goatee: undefined }} shadow={0.4} flap={0.1} t={t} light={{ from: 1, rim: "#ffe28a" }} />
      <g transform={`translate(${x - 330 * sc},${by}) rotate(${90 + hit * 5}) scale(${sc})`}><LightSword len={745} w={190} /></g><Glow x={540} y={by} r={760} ry={330} c="#ffcf4a" o={0.5} />
      {[250, 830].map((q) => <g key={q}><Burst x={q} y={by} t={t} at={d} r={210} /><Puff x={q} y={by} t={t} at={d} s={1.3} c="#d9c7e2" /></g>)}</Layer>
  </Camera>;
};
const Shield = ({ t, w }: S) => {
  const s = w("shield"), k = ez(t, s, "pop"), fly = clamp((t - s - 0.05) / 0.55);
  return <Camera t={t} cam={{ x: val(t, [[0, 520], [s, 560, "snap"]]), y: 940, z: val(t, [[0, 1.2], [s, 1.03, "snap"]]), r: val(t, [[0, -3], [s, 2, "snap"]]), shake: quake(t, s, 40) }}>
    {stoneHall(t)}
    <Layer><g transform="translate(140,1400)"><Stone g={0.8} c="#ffd257" t={t} /></g>
      <Toon x={790 + fly * 520} y={1430 - Math.sin(fly * Math.PI) * 300} s={1} f={-1} pose={fly > 0 ? P({ ...flail(t, 3), rot: -fly * 260 }) : P({ lean: 0.18, aF: 0.3 })} face={fly > 0 ? { eye: "hurt", mouth: "scream", open: 0.8 } : { eye: "dot", mouth: "smile", gx: 0.9 }} look={LOOK.brute} shadow={fly > 0 ? 0 : 0.4} t={t} />
      <Toon x={440} y={1440} s={1.2} pose={poses(t, [[0, { aF: 0.9, eF: 1.1, lean: 0.05, head: 0.15 }], [s - 0.16, { aF: 0.4, eF: 1.7, lean: -0.1 }, "ease", 0.14], [s, { aF: 1.5, eF: 0.05, lean: -0.16, aB: -0.8, eB: -0.4, lF: 0.35, lB: -0.4 }, "pop"]])} face={pick<Face>(t, [[0, { eye: "dot", mouth: "o", gx: 0.9, gy: 0.6 }], [s, { eye: "wide", mouth: "scream", open: 0.7, gx: 0.9 }], [s + 0.3, { eye: "happy", mouth: "grin", gx: 0.9 }]])} look={LOOK.june} shadow={0.4} flap={0.2 + quake(t, s, 0.8, 3)} t={t} light={{ from: 1, rim: "#ffe28a" }} />
      <g transform={`translate(690,1130) scale(${k * 0.82},${k}) rotate(${(1 - k) * 90})`}><LightShield r={205} /></g><Glow x={690} y={1130} r={640 * k} c="#ffcf4a" o={0.7} />
      <Burst x={790} y={1100} t={t} at={s + 0.03} r={380} /></Layer>
    <Flash t={t} at={s} c="#fff3c0" o={0.6} />
  </Camera>;
};
const Off = ({ t, w }: S) => {
  const h = w("hand"), o = w("off"), dark = t >= o;
  const g = dark ? 0 : val(t, [[0, 0.35], [h, 0.7, "snap"], [h + 0.4, 1, "slow"]]) * (t > o - 0.35 && Math.sin(t * 70) > 0.2 ? 0.45 : 1);
  const blink = t > o + 0.42 && t < o + 0.5;
  return <Camera t={t} cam={{ x: val(t, [[0, 500], [h, 620, "ease", 0.8]]), y: 930, z: val(t, [[0, 1.08], [h, 1.38, "slow", o - h]]), shake: dark ? 0 : 3 + 6 * clamp((t - h) / 0.9) }}>
    {stoneHall(t, dark ? 0 : 1)}
    <Layer><g transform="translate(830,1400)"><Stone g={g} t={t} /></g>
      {dark ? null : [2, 1].map((i) => <Toon key={i} x={170 - i * 110 + 60} y={1420} s={0.95} pose={P({ head: 0.05 })} face={{ eye: "dot", mouth: "flat", gx: 0.9 }} look={i === 1 ? LOOK.june : LOOK.brute} shadow={0.4} t={t} />)}
      <Toon x={510} y={1440} s={1.2} pose={poses(t, [[0, { aF: 0.6, eF: 1.0, head: 0.05 }], [h - 0.12, { aF: 1.72, eF: 0.0, lean: 0.14, lB: -0.3, head: -0.05 }, "snap"]])} face={pick<Face>(t, [[0, { eye: "dot", mouth: "smile", gx: 1, gy: -0.2 }], [h + 0.1, { eye: "wide", mouth: "grin", gx: 1, gy: -0.4 }]])} look={{ ...LOOK.milo, hat: "spiky", suit: false, tag: undefined, top: "#a89a84", legs: "#6d6252" }} shadow={0.4} light={{ from: 1, rim: g > 0.3 ? "#9ff0ff" : undefined }} t={t} /></Layer>
    {dark ? <g><rect width={W} height={H} fill="#06040d" opacity={1} />
      {blink ? null : [[446, 868, 1.6], [110, 960, 0.9], [262, 990, 0.8], [930, 950, 0.8]].map(([x, y, s], i) => t > o + 0.1 + i * 0.05 ? <g key={i}>{[-1, 1].map((q) => <g key={q}><ellipse cx={x + q * 36 * s} cy={y} rx={27 * s} ry={34 * s} fill="#fff" /><circle cx={x + q * 36 * s + (i === 3 ? -1 : 1) * (i ? 9 : t > o + 0.5 ? 0 : 12) * s} cy={y + (i ? 0 : t > o + 0.5 ? 0 : -6)} r={10 * s} fill={INK} /></g>)}</g> : null)}</g> : null}
  </Camera>;
};
const MopShot = ({ t, w }: S) => {
  const m = w("mop"), g = w("gave");
  const p = poses(t, [[0, { aF: 0.8, eF: 0.9, aB: -0.2, lean: 0.05 }], [g, { aF: 1.0, eF: 0.4 }, "ease"], [m, { aF: 0.85, eF: 0.55, sq: 0.95, lean: -0.04, head: 0.02 }, "pop"]]);
  const h = handAt(530, 1470, 1.3, 1, p), q = ring(t, m, 5, 6);
  return <Camera t={t} cam={{ x: 540, y: 930, z: val(t, [[0, 1.3], [m - 0.02, 1.5, "snap"]]) + t * 0.02, shake: quake(t, m, 26) }}>
    {stoneHall(t)}
    <Layer d={0.8}>{[0, 1, 2, 3].map((i) => <Toon key={i} x={[60, 235, 860, 1040][i]} y={1350} s={0.82} f={i < 2 ? 1 : -1} pose={P({ aF: i === 1 ? 1.4 : 0.2, eF: 0.2 })} face={{ eye: i === 2 ? "happy" : "dot", mouth: i === 2 ? "grin" : i === 0 ? "o" : "flat", gx: 0.9 }} look={kids[i + 1]} shadow={0.4} t={t} dark={0.12} />)}</Layer>
    <Layer>{t > m - 0.16 ? <g transform={`translate(${mix(1500, h[0], ez(t, m - 0.16, "in", 0.16))},${h[1] - 215 + q * 14}) rotate(${mix(60, 4, ez(t, m - 0.16, "in", 0.16)) + q * 6})`}><Mop len={440} /></g> : null}
      <Toon x={530} y={1470} s={1.3} pose={p} face={pick<Face>(t, [[0, { eye: "wide", mouth: "o", gx: 0.2 }], [m + 0.02, { eye: "tired", mouth: "flat", gx: 0.1, gy: 0.2 }]])} look={LOOK.milo} shadow={0.45} t={t} light={{ from: 1, rim: "#ffcf8a" }} />
      <Burst x={h[0]} y={h[1]} t={t} at={m} r={230} /></Layer>
    <Flash t={t} at={0} len={0.1} o={0.7} />
  </Camera>;
};
const TEAM = [LOOK.mage, LOOK.archer, LOOK.brute, LOOK.healer];
const dungeon = (t: number, floorY = 1400) => <Hall t={t} wall="#5d4a86" dark="#1d1433" floor="#463768" floorY={floorY} warm="#ff8f3a" />;
const Slime = ({ t, w }: S) => {
  const m = w("mopped"), tm = w("team"), sw = Math.sin((t - m) * 11);
  const mp = P({ lean: 0.3 + sw * 0.07, aF: 0.95 + sw * 0.22, eF: 0.4, aB: 1.2 + sw * 0.2, eB: 0.35, lF: 0.35, kF: 0.3, lB: -0.35, kB: 0.15, head: 0, hy: Math.abs(sw) * 6 }), mh = handAt(210, 1660, 1.2, 1, mp);
  return <Camera t={t} cam={{ x: val(t, [[0, 440], [0, 540, "slow", tm]]), y: 960, z: val(t, [[0, 1.12], [tm - 0.4, 1.06, "ease"]]), shake: quake(t, tm, 8) }}>
    {dungeon(t)}
    <Layer d={0.75}><Glow x={620} y={900} r={620} c="#ffb35c" o={0.35} />
      {[...TEAM, LOOK.captain].map((l, i) => { const x = [545, 665, 1040, 930, 800][i]; return <Toon key={i} x={x} y={1300} s={i === 4 ? 1.02 : 0.88} f={i < 2 ? 1 : -1} pose={poses(t, [[0, { aF: 0.2 }], [tm - 0.3 + i * 0.03, [{ aF: 2.7, eF: 0.2 }, { aF: 1.0, eF: 1.9, lean: -0.15 }, { aF: 2.4, eF: 1.5, aB: -2.4, eB: -1.5 }, { aF: 2.5, eF: 0.5, lean: 0.15 }, { aF: 0.7, eF: -1.4, aB: -0.7, eB: 1.4, head: -0.06 }][i], "pop"]])} face={t > tm - 0.3 ? { eye: i === 4 ? "tired" : "happy", mouth: i === 4 ? "smirk" : "grin", gx: 0.3 } : { eye: "dot", mouth: "smile" }} look={l} shadow={0.4} t={t} flap={i === 4 ? 0.25 : 0} light={{ from: -1, rim: "#ffb35c" }} />; })}</Layer>
    <Layer><path d={`M${100 + 160 * clamp((t - m) / 2)},1650 Q300,1590 460,1620 Q720,1580 860,1640 Q960,1680 800,1730 Q500,1790 240,1740Z`} fill="#7bd14e" {...st} strokeWidth={10} /><path d="M620,1640 q60,-24 120,0 M480,1690 q50,-20 90,6" stroke="#d6ff9e" strokeWidth={11} fill="none" strokeLinecap="round" />
      <g transform={`translate(${mh[0] + 20},${mh[1] - 90}) rotate(${-12 - sw * 13})`}><Mop len={400} wet sway={sw * 40} /></g>
      <Toon x={210} y={1660} s={1.2} pose={mp} face={{ eye: "tired", mouth: t > tm ? "teeth" : "flat", brow: 0.4, gx: 0.6, gy: 0.8, sweat: true }} look={LOOK.milo} shadow={0.4} t={t} light={{ from: 1, rim: "#ffcf8a" }} /></Layer>
    <Flash t={t} at={tm} o={0.95} len={0.2} />
  </Camera>;
};
const Boots = ({ t, w }: S) => {
  const hits = [w("wipe"), w("boots") + 0.1, w("shirt")], inn = w("in");
  const jolt = hits.reduce((a, h) => a + (t > h ? Math.exp(-(t - h) * 9) : 0), 0);
  const bootAt = (h: number) => { const q = t - h; return { y: val(t, [[0, -520], [h - 0.12, 0, "in", 0.12], [h + 0.3, -620, "ease"]]), x: q > 0 && q < 0.3 ? Math.sin(q * 42) * 74 : 0 }; };
  return <Camera t={t} cam={{ x: 540, y: 1040, z: 1.04 + t * 0.03, shake: 14 * jolt }}>
    {dungeon(t, 1330)}
    <Layer><ellipse cx={520} cy={1470} rx={520} ry={62} fill="#7bd14e" {...st} strokeWidth={9} />
      <Toon x={400} y={1470 + jolt * 14} s={1.55} pose={P({ hy: 88 + jolt * 8, lean: 1.28 + jolt * 0.05, lF: 1.1, kF: 2.2, lB: 0.4, kB: 1.8, aF: 0.35 + Math.sin(t * 9) * 0.2, eF: 0.1, aB: 0.1, eB: 0.1, head: -0.95 })} face={t > inn ? { eye: "tired", mouth: "flat", gx: 0.5, brow: 0.3 } : { eye: jolt > 0.35 ? "shut" : "dot", mouth: jolt > 0.35 ? "teeth" : "flat", brow: 0.7, gx: 0.8 }} look={LOOK.milo} t={t} light={{ from: 1, rim: "#ffcf8a" }} holdF={<g transform="translate(0,26)"><path d="M-44,-18 H44 V22 H-44Z" fill="#d9a65a" {...st} strokeWidth={7} /></g>} />
      {hits.map((h, i) => { const b = bootAt(h); const c = [LOOK.brute, LOOK.archer, LOOK.captain][i]; const x = [390, 340, 420][i]; return t > h - 0.14 ? <g key={i} transform={`translate(${x + b.x},${1170 + b.y}) rotate(${-8 + b.x * 0.06})`}><path d="M-52,-900 V-120 H56 V-900Z" fill={c.legs} {...st} strokeWidth={13} /><path d="M-62,-170 H66 L70,-70 Q150,-62 148,10 H-66Z" fill={c.boots} {...st} strokeWidth={13} /><path d="M-66,4 H148 V28 H-66Z" fill="#7bd14e" {...st} strokeWidth={9} /></g> : null; })}
      {hits.map((h, i) => t > h + 0.12 ? <path key={i} d={`M${[350, 290, 410][i]},${[1200, 1214, 1196][i]} q50,-22 110,4 q-10,40 -50,30 q-50,16 -60,-34Z`} fill="#7bd14e" {...st} strokeWidth={7} /> : null)}
      {hits.map((h, i) => <Puff key={`p${i}`} x={[390, 340, 420][i]} y={1190} t={t} at={h} s={1} c="#a8e87e" />)}</Layer>
  </Camera>;
};
const Coat = ({ t, w }: S) => {
  const j = w("janitor"), dn = ez(t, j - 0.14, "in", 0.14), sq = t > j ? ring(t, j, 5, 6) : 0;
  return <Camera t={t} cam={{ x: 540, y: 930, z: 1.2 + 0.12 * ez(t, j, "snap"), shake: quake(t, j, 16) }}>
    {dungeon(t)}
    <Layer d={0.85}><Toon x={val(t, [[0, 1150], [0, 800, "ease", 0.4], [j + 0.1, 1300, "ease", 0.7]])} y={1400} s={1.12} f={t > j + 0.1 ? 1 : -1} pose={P({ ...run(t * 1.6, 0.4), ...(t < j + 0.1 ? { aF: val(t, [[0, 1], [j - 0.3, 2.7, "ease", 0.2], [j - 0.1, 1.2, "hit"]]), eF: 0.2 } : {}) })} face={{ eye: "tired", mouth: "smirk", gx: 0.3 }} look={LOOK.brute} shadow={0.4} t={t} /></Layer>
    <Layer>{(() => { const h = handAt(430, 1480, 1.34, 1, P({ aF: 0.8, eF: 0.6 })); return <g transform={`translate(${h[0]},${h[1] - 190}) rotate(3)`}><Mop len={420} /></g>; })()}<Toon x={430} y={1480} s={1.34} pose={poses(t, [[0, { aF: 0.8, eF: 0.6, aB: 0.3, head: -0.05 }], [j, { aF: 0.8, eF: 0.6, aB: -0.1, sq: 0.9, head: 0.06 }, "hit"], [j + 0.07, { aF: 0.8, eF: 0.6, aB: -0.1, sq: 1, head: 0.02 }, "pop"]])} face={{ eye: "dot", mouth: "smile", gx: 0.9, gy: -0.2 }} look={LOOK.milo} shadow={0.45} t={t} light={{ from: 1, rim: "#ffcf8a" }} />
      
      {t > j - 0.16 ? <g transform={`translate(${mix(740, 436, dn)},${mix(560, 712, dn) + sq * 10}) rotate(${mix(-60, 0, dn) + sq * 3}) scale(1.22)`}><path d={`M-150,96 Q-170,-60 -96,-122 Q0,-176 96,-122 Q172,-60 152,96 L${176 + sq * 14},330 Q140,356 104,330 Q70,360 30,332 Q0,360 -36,332 Q-74,360 -108,330 Q-146,352 ${-178 - sq * 14},322Z`} fill="#8a5a34" {...st} strokeWidth={11} /><path d="M-96,-122 Q0,-66 96,-122 Q70,-40 0,-30 Q-70,-40 -96,-122Z" fill="#f2e3c4" {...st} strokeWidth={9} /><path d="M0,-30 V330" stroke={INK} strokeWidth={8} opacity={0.6} />{[70, 150, 230].map((y) => <circle key={y} cx={20} cy={y} r={11} fill="#ffd35c" stroke={INK} strokeWidth={5} />)}</g> : null}
      <Puff x={440} y={640} t={t} at={j} s={1.3} c="#cbb79a" /></Layer>
  </Camera>;
};
const Grin = ({ t, w }: S) => {
  const j = w("june"), n = w("name"), up = ez(t, j - 0.05, "snap");
  const jp = poses(t, [[0, { aF: 2.0, eF: 0.3, lean: 0.2 }], [j - 0.05, { aF: 2.95, eF: 0.0, lean: -0.05, head: 0.08 }, "snap"], [n, { aF: 2.9, eF: 0.1, lean: 0, head: 0.18 }, "pop"]]), h = handAt(810, 1500, 1.3, -1, jp);
  return <Camera t={t} cam={{ x: 560, y: 860, z: 1.22 + t * 0.05, r: 1.5 }}>
    {dungeon(t)}
    <Layer><Glow x={760} y={820} r={760} c="#ffd98a" o={0.5 * up} />
      <Toon x={350} y={1500} s={1.34} pose={poses(t, [[0, { aF: 0.4, eF: 0.8, head: 0 }], [j, { aF: 0.4, eF: 0.8, head: -0.07, lean: -0.04 }, "snap"], [n, { aF: 0.4, eF: 0.8, head: 0.05, lean: 0.03 }, "ease"]])} face={pick<Face>(t, [[0, { eye: "dot", mouth: "flat", gx: 0.9 }], [j + 0.05, { eye: "wide", mouth: "o", open: 0.1, gx: 1 }], [n - 0.05, { eye: "happy", mouth: "smile", gx: 0.9 }]])} look={LOOK.milo} t={t} light={{ from: 1, rim: "#ffe9a8" }} />
      <Toon x={810} y={1500} f={-1} s={1.3} pose={jp} face={pick<Face>(t, [[0, { eye: "dot", mouth: "smile", gx: 0.9 }], [n - 0.05, { eye: "happy", mouth: "grin", gx: 0.9, browY: 0.4 }]])} look={LOOK.june} flap={0.12} t={t} light={{ from: -1, rim: "#ffe9a8" }} />
      <g transform={`translate(${mix(mix(372, h[0], up), 1500, ez(t, j + 0.1, "ease", 0.4))},${mix(mix(700, h[1] - 60, up), 250, ez(t, j + 0.1, "ease", 0.4))}) rotate(${mix(0, 60, up) + 260 * ez(t, j + 0.1, "ease", 0.4)}) scale(${mix(1.22, 0.9, up)})`}><path d={`M-150,96 Q-170,-60 -96,-122 Q0,-176 96,-122 Q172,-60 152,96 L176,330 Q140,356 104,330 Q70,360 30,332 Q0,360 -36,332 Q-74,360 -108,330 Q-146,352 -178,322Z`} fill="#8a5a34" {...st} strokeWidth={11} /><path d="M-96,-122 Q0,-66 96,-122 Q70,-40 0,-30 Q-70,-40 -96,-122Z" fill="#f2e3c4" {...st} strokeWidth={9} /><path d="M0,-30 V330" stroke={INK} strokeWidth={8} opacity={0.6} /></g></Layer>
    <Dust t={t} c="#ffe9b0" />
  </Camera>;
};
const Eye = ({ t, w }: S) => {
  const k = w("killed"), e = w("eye"), o = val(t, [[0, 0], [w("one") - 0.1, 0.1, "ease"], [e - 0.02, 1, "pop"]]);
  return <Camera t={t} cam={{ x: 540, y: val(t, [[0, 1080], [k, 960, "ease"], [e - 0.4, 930, "ease"]]), z: val(t, [[0, 1.12], [k - 0.1, 1.02, "ease"], [e - 0.03, 1.4, "snap"]]), r: val(t, [[0, 0], [e, -4, "snap"]]), shake: quake(t, e, 48, 5) }}>
    <Hall t={t} wall="#53407c" dark="#150e28" floor="#3d2f5e" floorY={1340} warm="#ff8f3a" lit={t > e ? 0.35 : 1} />
    <Layer><g transform="translate(540,1290) scale(0.98)"><Beast eye={o} t={t} look={val(t, [[0, 0], [e + 0.2, -0.9, "snap"], [e + 0.45, 0.6, "snap"]])} rise={ez(t, e, "ease")} /></g>
      {[...TEAM.slice(0, 2), LOOK.captain, TEAM[2]].map((l, i) => { const x = [110, 270, 800, 975][i], y = [1420, 1455, 1470, 1430][i]; return <Toon key={i} x={x} y={y} s={i === 2 ? 0.74 : 0.66} f={i < 2 ? 1 : -1} pose={t > e + 0.12 ? P({ lean: -0.1, aF: 0.5, eF: 0.5, sq: 1.03 }) : poses(t, [[0, { aF: 0.3 }], [k - 0.12 + i * 0.04, [{ aF: 2.7 }, { aF: 1.0, eF: 1.9 }, { aF: 0.7, eF: -1.4, aB: -0.7, eB: 1.4 }, { aF: 2.4, eF: 1.5, aB: -2.4, eB: -1.5 }][i], "pop"]])} face={t > e + 0.12 ? { eye: "wide", mouth: "wobble", brow: 1, gx: 0 } : i === 2 ? { eye: "tired", mouth: "smirk", gx: 0.2 } : { eye: "happy", mouth: "grin", gx: 0.2 }} look={l} shadow={0.4} t={t} flap={0.1} light={{ from: 1, rim: t > e ? "#ffd23a" : "#ffb35c", shade: 0.4 }} />; })}</Layer>
    <Dust t={t} c="#ffb070" n={30} up={90} />
    <Flash t={t} at={k - 0.1} o={0.55} len={0.12} /><Flash t={t} at={e - 0.01} c="#ffd84a" o={0.4} />
  </Camera>;
};
const Run = ({ t, w }: S) => {
  const d = w("door"), c = w("closing"), e = w("everybody");
  const shut = val(t, [[0, 0.04], [d, 0.16, "snap"], [c, 0.4, "ease", 0.6], [e, 0.56, "slow", 1.2]]);
  return <Camera t={t} cam={{ x: val(t, [[0, 640], [e, 500, "snap"]]), y: val(t, [[0, 800], [e, 1010, "snap"]]), z: val(t, [[0, 1.26], [e, 1.02, "snap"]]), shake: 5 + quake(t, d, 26, 4) + (t > e ? 13 : 0) }}>
    {dungeon(t, 1360)}
    <Layer><Glow x={800} y={1000} r={760} c="#ffe2a0" o={0.6} /><g transform="translate(800,1380)"><SlabDoor shut={shut} w={440} h={740} /></g>
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={620 + i * 90} cy={680 + ((t * 700 + i * 130) % 700)} r={9 + (i % 3) * 5} fill="#8b84a6" stroke={INK} strokeWidth={4} />)}
      <Toon x={360 + (t > e ? Math.sin(t * 30) * 9 : 0)} y={1540} s={1.05} f={1} pose={t > e ? P({ sq: 1, aF: 0.9, eF: 1.0, rot: Math.sin((t - e) * 14) * 9, lean: -0.05 }) : poses(t, [[0, { aF: 0.9, eF: 1.0 }], [d, { aF: 0.9, eF: 1.0, lean: -0.12, head: -0.15 }, "snap"]])} face={{ eye: "wide", mouth: t > e ? "scream" : "o", open: 0.5, brow: 1, gx: t > e ? Math.sin(t * 16) : 0.9, gy: -0.2 }} look={LOOK.milo} shadow={0.4} t={t} light={{ from: 1, rim: "#ffe2a0" }} holdF={<g transform="rotate(100) translate(0,-150)"><Mop len={330} /></g>} />
      {t > e - 0.1 ? [LOOK.archer, LOOK.brute, LOOK.mage, LOOK.june, LOOK.healer].map((l, i) => { const q = (t - e + 0.1) * (1150 + i * 40) - i * 270; const near = i % 2 === 0; return <Toon key={i} x={-260 + q * 1.15} y={near ? 1700 : 1480} s={near ? 1.3 : 1} pose={P(run(t * 3.4 + i * 0.37, 1))} face={{ eye: i === 3 ? "wide" : "wide", mouth: "scream", open: 0.6 + 0.4 * rnd(i), brow: 1, gx: 0.9, sweat: i !== 3 }} look={l} t={t} flap={0.9} shadow={0.35} light={{ from: 1, rim: "#ffe2a0" }} />; }) : null}
      {t > e ? Array.from({ length: 6 }, (_, i) => <Puff key={i} x={150 + i * 170} y={1690} t={t} at={e + i * 0.13} s={1.3} />) : null}</Layer>
  </Camera>;
};
const Collar = ({ t, w }: S) => {
  const s = w("stopped"), g = w("grabbed"), lift = ez(t, g + 0.05, "pop", 0.35), kx = val(t, [[0, -260], [0, 330, "ease", s]]);
  const kp = t < s - 0.02 ? P(run(t * 3, 0.9)) : poses(t, [[s, { lean: -0.32, lF: 0.6, lB: 0.2, aF: 0.4, eF: 0.8, aB: -0.6 }], [s, { lean: -0.32, lF: 0.6, lB: 0.2, aF: 0.4, eF: 0.8, aB: -0.6 }, "hit"], [s + 0.3, { lean: 0, head: 0.05, aF: 0.2 }, "ease"], [g - 0.09, { lean: 0.14, aF: 1.5, eF: 0.05, lF: 0.3, lB: -0.25 }, "hit"], [g + 0.05, { lean: -0.04, aF: 2.05, eF: 0.1, lF: 0.25, lB: -0.25 }, "pop"]]);
  return <Camera t={t} cam={{ x: val(t, [[0, 480], [g, 560, "snap"]]), y: val(t, [[0, 980], [g, 900, "snap"]]), z: val(t, [[0, 1.02], [g, 1.2, "snap"]]), r: val(t, [[0, 0], [g, 3, "snap"]]), shake: quake(t, g, 32) }}>
    {dungeon(t, 1400)}
    <Layer d={0.8}><g transform="translate(990,1360) scale(0.72)"><SlabDoor shut={0.6} /></g><Glow x={990} y={1100} r={460} c="#ffe2a0" o={0.5} /></Layer>
    <Layer><Toon x={kx} y={1540} s={1.36} pose={kp} face={pick<Face>(t, [[0, { eye: "dot", mouth: "flat", gx: 1 }], [s + 0.18, { eye: "tired", mouth: "flat", gx: 1, brow: -0.3 }]])} look={LOOK.captain} shadow={0.45} t={t} flap={val(t, [[0, 0.9], [s, 0.15, "ease"]])} light={{ from: 1, rim: "#ffe2a0" }} />
      <Toon x={mix(760, 672, lift)} y={mix(1540, 1372, lift) + (t > g + 0.3 ? Math.sin(t * 8) * 5 : 0)} s={1.18} f={-1} pose={t > g ? P({ aF: 0.95 + Math.sin(t * 16) * 0.1, eF: 1.1, aB: 1.15, eB: 1.25, lF: 0.3 + Math.sin(t * 13) * 0.4, kF: 0.5, lB: -0.1 - Math.sin(t * 13) * 0.4, kB: 0.6, sq: 1 + 0.07 * lift, head: 0.12 }) : P({ aF: 0.9, eF: 1, lean: -0.05 })} face={pick<Face>(t, [[0, { eye: "wide", mouth: "o", brow: 1, gx: 0.8 }], [s + 0.12, { eye: "happy", mouth: "smile", gx: 0.9, brow: 0.6 }], [g, { eye: "wide", mouth: "teeth", brow: 1.2, gx: 0.9 }]])} look={LOOK.milo} shadow={lift > 0.4 ? 0.15 : 0.4} t={t} light={{ from: 1, rim: "#ffe2a0" }} />
      <Puff x={430} y={1550} t={t} at={s} s={1.6} /><Burst x={625} y={1050} t={t} at={g} r={280} /></Layer>
  </Camera>;
};
const Sorry = ({ t, w, talk }: S) => {
  const a = w("alive"), n = w("need");
  return <Camera t={t} cam={{ x: 540, y: 900, z: 1 + t * 0.045, r: -2 }}>
    <Layer d={0.5}><Grad stops={[[0.3, "#2a1c48"], [0.6, "#6a4a86"], [0.75, "#2a1c48"]]} /><g transform="translate(850,1250) scale(0.9)"><SlabDoor shut={0.72} /></g><Glow x={850} y={1100} r={620} c="#ffe2a0" o={0.6} />
      <Toon x={850} y={1230} s={0.62} f={-1} back={t < a - 0.1} pose={t < a - 0.1 ? P(run(t * 2.6, 0.7)) : poses(t, [[a - 0.1, { lean: -0.1 }], [a, { lean: 0.12, aF: 1.3, eF: 0.2, head: 0.05 }, "pop"]])} face={{ eye: "wide", mouth: "scream", open: 0.5, brow: 1.2, gx: 0.8 }} look={LOOK.june} t={t} flap={0.5} light={{ from: 1, rim: "#ffe2a0" }} /></Layer>
    <Layer><Toon x={400} y={2360} s={3} pose={P({ aF: 1.25, eF: 0.35, aB: -0.1, head: val(t, [[0, 0.02], [n, -0.03, "slow"], [a - 0.2, 0.07, "slow"]]), lean: 0.01 })} face={{ eye: pick(t, [[0, "tired"], [0.42, "shut"], [0.54, "tired"], [n + 0.8, "shut"], [n + 0.9, "tired"]]), mouth: "talk", brow: 0.35, gx: 0.55, gy: 0.1 }} talk={talk * 0.7} look={LOOK.captain} t={t} flap={0.08} light={{ from: 1, rim: "#ffe2a0", shade: 0.42 }} /></Layer>
    <Dust t={t} c="#ffcf9a" n={18} />
  </Camera>;
};
const LetGo = ({ t, w, talk, T, len }: S) => {
  const END = T - t + len; // so the last picture runs straight into the first
  const j = w("janitor"), go = j + 0.32, cut = go + 0.4;
  if (t > cut) { const q = t - cut; return <Camera t={t} cam={{ x: W / 2, y: H / 2, z: 1.16, r: noise(t * 0.8, 2) * 2.4, shake: 9 }}><FallUp t={T - END + 0.4} k={val(q, [[0, 0], [0, 1, "in", len - cut]])} scream={0.8} /></Camera>; }
  const open = ez(t, go, "hit"), y = 1320 + 2600 * clamp(t - go) ** 1.7;
  return <Camera t={t} cam={{ x: 560, y: val(t, [[0, 930], [go, 1010, "ease"]]), z: 1.04 + t * 0.03, r: 2, shake: quake(t, go, 20) }}>
    <Layer d={0.4}><Grad stops={[[0.3, "#ffcf8f"], [0.5, "#c9707b"], [0.7, "#2c1c4c"]]} /><Glow x={420} y={700} r={900} c="#fff0c4" o={0.55} /></Layer>
    <Layer d={0.6}><RockSide side={1} edge={1000} c="#4d3474" hi="#6a4a8c" seed={4} /></Layer>
    <Layer><path d="M-400,1500 L200,1512 L470,1490 L500,1570 L450,1660 L480,1800 L420,2900 H-400Z" fill="#46305f" {...st} strokeWidth={14} /><path d="M-400,1500 L200,1512 L470,1490 L488,1540 L200,1562 L-400,1552Z" fill="#ffc78a" opacity={0.7} />
      <Toon x={708} y={y - 20} s={1.12} f={-1} pose={t > go ? P({ ...flail(t, 3), aF: 2.6, aB: 2.3 }) : P({ aF: 0.95 + Math.sin(t * 14) * 0.08, eF: 1.1, aB: 1.15, eB: 1.25, lF: 0.3 + Math.sin(t * 9) * 0.35, kF: 0.6, lB: -0.1 - Math.sin(t * 9) * 0.35, kB: 0.7, sq: 1.06, head: 0.1 })} face={t > go ? { ...FALL, gx: 0.9 } : { eye: "wide", mouth: t > w("miss") ? "wobble" : "teeth", brow: 1.3, gx: 0.9, sweat: true }} look={LOOK.milo} t={t} light={{ from: -1, rim: "#fff0c4" }} />
      <Toon x={330} y={1505} s={1.3} pose={poses(t, [[0, { aF: 1.86, eF: 0.12, aB: -0.2, lF: 0.2, lB: -0.25, lean: 0.03 }], [go, { aF: 1.75, eF: 0.0, aB: -0.2, lF: 0.2, lB: -0.25, lean: 0.0 }, "snap"]])} face={{ eye: "tired", mouth: t > j + 0.3 ? "flat" : "talk", brow: 0.35, gx: 0.8 }} talk={talk} look={LOOK.captain} shadow={0.4} t={t} flap={0.25} light={{ from: 1, rim: "#fff0c4" }} />
      <Burst x={690} y={880} t={t} at={go} r={150 * open} n={8} /></Layer>
  </Camera>;
};
const SCENES: Record<string, React.FC<S>> = { fall: Fall, hand: Hand, tag: Tag, drop: Drop, maw: Maw, scream: Scream, lunch: Lunch, blank: Blank, stone: StoneShot, sword: Sword, door: Door, shield: Shield, off: Off, mop: MopShot, slime: Slime, boots: Boots, coat: Coat, grin: Grin, eye: Eye, run: Run, collar: Collar, sorry: Sorry, letgo: LetGo };

/** Captions: two to four words, the word being said is lit, big enough for a phone. */
const HOT: Record<string, string> = { fall: "power", hand: "me", tag: "janitor", drop: "falling", maw: "mouth", scream: "june", lunch: "friend", blank: "who", stone: "stone", sword: "sword", door: "door", shield: "shield", off: "off", mop: "mop", slime: "team", boots: "boots", coat: "janitor", grin: "name", eye: "eye", run: "closing ran", collar: "collar", sorry: "sorry alive", letgo: "miss janitor" };
const Caps: React.FC<{ words: Word[]; t: number; kaneFrom: number; hot: Set<Word> }> = ({ words, t, kaneFrom, hot: hots }) => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) { cur.push(w); if (/[.,?!]$/.test(w.text) || cur.length >= 4 || cur.map((x) => x.text).join(" ").length > 17) { pages.push(cur); cur = []; } }
  if (cur.length) pages.push(cur);
  for (let i = 1; i < pages.length; i++) if (pages[i].length === 1 && !/[.,?!]$/.test(pages[i - 1][pages[i - 1].length - 1].text)) { if (pages[i - 1].length > 2) pages[i].unshift(pages[i - 1].pop()!); else { pages[i - 1].push(...pages[i]); pages.splice(i, 1); i--; } }
  const n = pages.findIndex((p, i) => t >= p[0].start - 0.03 && t < Math.min(pages[i + 1]?.[0].start - 0.03 || 1e9, p[p.length - 1].end + 0.35));
  if (n < 0) return null;
  const p = pages[n], kane = p[0].start >= kaneFrom, pop = 0.86 + 0.14 * ez(t, p[0].start - 0.03, "pop", 0.18);
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1395, height: 240, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FONT.caption, fontWeight: 900, fontSize: 84, lineHeight: 1.08, transform: `scale(${pop})`, WebkitTextStroke: "17px #0d0716", paintOrder: "stroke fill", textShadow: "0 7px 0 #0d0716" }}>
    <div style={{ textWrap: "balance" }}>{p.map((w, i) => { const on = t >= w.start - 0.03, hot = hots.has(w); return <span key={i} style={{ display: "inline-block", margin: "0 0.13em", color: hot && on ? "#ffd23f" : kane ? "#ffb3a3" : "#fff", transform: hot ? `scale(${1 + 0.12 * (on ? Math.exp(-(t - w.start) * 7) : 0)})` : undefined }}>{w.text.toUpperCase()}</span>; })}</div>
  </div>;
};
export interface OpeningProps { words: Word[]; env?: number[]; noCaps?: boolean; [k: string]: unknown }
export const openingShots = (words: Word[]): Shot[] => layoutShots(OPENING, words, TAIL);
export const openingMeta: CalculateMetadataFunction<OpeningProps> = ({ props }) => { const s = openingShots(props.words); return { durationInFrames: Math.round(s[s.length - 1].to * 30) }; };
export const Opening: React.FC<OpeningProps> = ({ words, env, noCaps }) => {
  const T = useCurrentFrame() / 30, shots = openingShots(words);
  const s = [...shots].reverse().find((x) => T >= x.from - 0.001) ?? shots[0], Scene = SCENES[s.id];
  const w = (k: string) => { const a = wordAt(s.words, k); if (a === undefined) throw new Error(`${s.id}: no word ${k}`); return a - s.from; };
  const speaking = words.some((x) => T >= x.start && T < x.end);
  const talk = env ? env[Math.round(T * 30)] ?? 0 : speaking ? 0.3 + 0.7 * Math.abs(Math.sin(T * 17)) : 0;
  return <AbsoluteFill style={{ background: "#0d0716" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><Defs /><Scene t={T - s.from} w={w} len={s.to - s.from} T={T} talk={talk} /><rect width={W} height={H} fill="url(#vig)" /><rect y={1300} width={W} height={620} fill="url(#capfade)" /></svg>
    {noCaps ? null : <Caps words={words} t={T} hot={new Set(shots.flatMap((x) => x.words.filter((q) => (HOT[x.id] ?? "").split(" ").includes(clean(q.text)))))} kaneFrom={shots.find((x) => x.id === "sorry")!.words[0].start} />}
  </AbsoluteFill>;
};
void C; void (null as unknown as CamState);
