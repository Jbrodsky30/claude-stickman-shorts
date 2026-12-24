import React from "react";
import { C, FONT } from "../kit/style";
import { P, type Pose } from "./motion";

/**
 * Cartoon person, drawn facing right and flipped with `f`. Rig units: about 600 tall, head radius 105.
 * Two things the older Stick rig could not do: the head turns and tilts with the body, and the face has a
 * gaze, so a character can look at whatever the line is about.
 */
export type Eye = "dot" | "wide" | "shut" | "happy" | "glare" | "tired" | "hurt";
export type Mouth = "flat" | "smile" | "grin" | "smirk" | "frown" | "scream" | "teeth" | "o" | "wobble" | "talk" | "none";
export interface Face { eye: Eye; mouth: Mouth; brow?: number; browY?: number; gx?: number; gy?: number; open?: number; sweat?: boolean; shade?: number; tear?: boolean }
export interface Look {
  skin: string; top: string; trim: string; legs: string; boots: string; sleeves?: string; hands?: string;
  hair?: string; hat?: "cap" | "swept" | "spiky" | "long" | "hood" | "helm" | "bun" | "curly" | "none"; hatColor?: string;
  cape?: [string, string]; armor?: [string, string]; goatee?: string; suit?: boolean; wide?: number; tall?: number; belt?: string; tag?: string; lv?: number | string; scarf?: string;
}
const INK = 8;
const LEG = 98, TOR = 168, UP = 88, FO = 84, R = 105;
type V = [number, number];
const at = (o: V, a: number, len: number): V => [o[0] + Math.sin(a) * len, o[1] + Math.cos(a) * len];
/** Rubber limb: one smooth curve that still reads as an elbow or knee. */
const bend = (a: V, j: V, c: V) => { const m: V = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; return `M${a} Q${m[0] + (j[0] - m[0]) * 1.7},${m[1] + (j[1] - m[1]) * 1.7} ${c}`; };
const Tube: React.FC<{ d: string; w: number; c: string }> = ({ d, w, c }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={C.ink} strokeWidth={w + INK * 2} /><path d={d} stroke={c} strokeWidth={w} /></g>
);

/** The tag he wears in every shot. LV 0 is the joke and the plot. */
export const NameTag: React.FC<{ name: string; fade?: number; lv?: number | string }> = ({ name, fade = 0, lv = 0 }) => (
  <g><rect x={-52} y={-32} width={104} height={66} rx={7} fill="#fbf7ea" stroke={C.ink} strokeWidth={6} /><rect x={-52} y={-32} width={104} height={13} fill="#d8433f" stroke={C.ink} strokeWidth={4} />
    <g textAnchor="middle" fontFamily={FONT.caption} fontWeight={900} fill={C.ink} opacity={1 - fade}><text y={9} fontSize={30}>{name}</text><text y={25} fontSize={lv === "?" ? 17 : 12}>{lv === "?" ? "LV ?" : `JANITOR LV ${lv}`}</text></g></g>
);

export const FaceArt: React.FC<{ face: Face; k?: number; talk?: number }> = ({ face, talk = 0 }) => {
  const { eye, mouth, brow = 0, browY = 0, gx = 0.4, gy = 0 } = face;
  const cx = gx * 34, cy = gy * 26 + 4, s = 33;
  const ink = C.ink;
  const eyes = [-1, 1].map((q) => {
    const x = cx + q * s, y = cy;
    if (eye === "shut") return <path key={q} d={`M${x - 15},${y} q15,13 30,0`} stroke={ink} strokeWidth={8} fill="none" strokeLinecap="round" />;
    if (eye === "happy") return <path key={q} d={`M${x - 16},${y + 7} q16,-24 32,0`} stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" />;
    if (eye === "hurt") return <path key={q} d={`M${x - q * 14},${y - 12} L${x + q * 10},${y} L${x - q * 14},${y + 12}`} stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (eye === "wide") return <g key={q}><ellipse cx={x} cy={y - 4} rx={29} ry={35} fill="#fff" stroke={ink} strokeWidth={7} /><circle cx={x + gx * 9} cy={y - 4 + gy * 14} r={9.5} fill={ink} /></g>;
    if (eye === "glare") return <g key={q}><path d={`M${x - 20},${y - (q < 0 ? 13 : 3)} L${x + 20},${y - (q < 0 ? 3 : 13)} Q${x + 18},${y + 15} ${x},${y + 15} Q${x - 18},${y + 15} ${x - 20},${y - (q < 0 ? 13 : 3)}Z`} fill="#fff" stroke={ink} strokeWidth={6} strokeLinejoin="round" /><circle cx={x + gx * 7} cy={y + 4} r={7.5} fill={ink} /></g>;
    if (eye === "tired") return <g key={q}><ellipse cx={x} cy={y + 4} rx={12} ry={11} fill={ink} /><path d={`M${x - 19},${y - 5} h38`} stroke={ink} strokeWidth={8} strokeLinecap="round" /></g>;
    return <g key={q}><ellipse cx={x} cy={y} rx={12.5} ry={17} fill={ink} /><circle cx={x + 4} cy={y - 6} r={4.5} fill="#fff" /></g>;
  });
  const by = cy - (eye === "wide" ? 54 : 34) - browY * 16;
  const brows = [-1, 1].map((q) => <path key={q} d={`M${cx + q * (s - 17)},${by - brow * 13 + 3} L${cx + q * (s + 18)},${by + brow * 11 + 3}`} stroke={ink} strokeWidth={10} strokeLinecap="round" />);
  const my = cy + 46 + (eye === "wide" ? 4 : 0);
  const o = Math.max(0, face.open ?? 0.5);
  let m: React.ReactNode = null;
  const line = (d: string, w = 8) => <path d={d} stroke={ink} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const hole = (w: number, h: number, up: number) => {
    const d = `M${cx - w},${my + up} Q${cx},${my - up * 0.6 - 4} ${cx + w},${my + up} Q${cx + w * 0.95},${my + h} ${cx},${my + h} Q${cx - w * 0.95},${my + h} ${cx - w},${my + up}Z`;
    return <g><path d={d} fill="#5a1628" stroke={ink} strokeWidth={8} strokeLinejoin="round" />{h > 24 ? <path d={`M${cx - w * 0.55},${my + h - 6} Q${cx},${my + h * 0.55} ${cx + w * 0.55},${my + h - 6}Z`} fill="#e2566a" /> : null}</g>;
  };
  if (mouth === "talk") m = talk > 0.12 ? hole(17 + talk * 10, 10 + talk * 30, 0) : line(`M${cx - 15},${my} h30`);
  else if (mouth === "flat") m = line(`M${cx - 17},${my} h34`);
  else if (mouth === "smile") m = line(`M${cx - 24},${my - 5} q24,22 48,0`);
  else if (mouth === "smirk") m = line(`M${cx - 20},${my + 4} Q${cx + 10},${my + 10} ${cx + 32},${my - 14}`);
  else if (mouth === "frown") m = line(`M${cx - 22},${my + 9} q22,-20 44,0`);
  else if (mouth === "wobble") m = line(`M${cx - 26},${my + 6} q7,-13 14,-2 t14,0 t13,-1 t12,3`);
  else if (mouth === "o") m = <ellipse cx={cx} cy={my + 4} rx={10 + o * 5} ry={12 + o * 9} fill="#5a1628" stroke={ink} strokeWidth={7} />;
  else if (mouth === "scream") m = hole(24 + o * 12, 22 + o * 30, 6);
  else if (mouth === "grin" || mouth === "teeth") {
    const w = 36, u = mouth === "grin" ? -8 : 6, h = mouth === "grin" ? 24 : 26;
    m = <g><path d={mouth === "grin" ? `M${cx - w},${my + u} Q${cx},${my + 6} ${cx + w},${my + u} Q${cx + w - 6},${my + h} ${cx},${my + h} Q${cx - w + 6},${my + h} ${cx - w},${my + u}Z` : `M${cx - w},${my + h} Q${cx - w},${my - 6} ${cx},${my - 6} Q${cx + w},${my - 6} ${cx + w},${my + h}Z`} fill="#fff" stroke={ink} strokeWidth={8} strokeLinejoin="round" />
      {line(`M${cx - w + 6},${my + 10} H${cx + w - 6}`, 4)}{[-0.45, 0, 0.45].map((q) => <g key={q}>{line(`M${cx + q * w},${my + (mouth === "grin" ? 2 : -3)} v${mouth === "grin" ? 19 : 26}`, 4)}</g>)}</g>;
  }
  return (
    <g>
      {eyes}{eye === "glare" ? null : brows}{eye === "glare" ? [-1, 1].map((q) => <path key={q} d={`M${cx + q * 12},${cy - 8} L${cx + q * 56},${cy - 26}`} stroke={ink} strokeWidth={11} strokeLinecap="round" />) : null}{m}
      {face.sweat ? <path d={`M${cx - 78},${cy - 34} q-13,20 0,24 q13,-4 0,-24Z`} fill="#8fdcff" stroke={ink} strokeWidth={5} strokeLinejoin="round" /> : null}
      {face.tear ? [-1, 1].map((q) => <path key={q} d={`M${cx + q * (s + 12)},${cy + 18} q-9,16 0,20 q9,-4 0,-20Z`} fill="#8fdcff" stroke={ink} strokeWidth={4} />) : null}
    </g>
  );
};

const Hair: React.FC<{ look: Look; back?: boolean }> = ({ look, back }) => {
  const h = look.hair ?? "#4a3226", c = look.hatColor ?? h, st = { stroke: C.ink, strokeWidth: INK, strokeLinejoin: "round" as const };
  if (back) {
    if (look.hat === "long") return <path d="M-20,-112 Q-150,-90 -136,40 Q-140,130 -96,150 Q-60,120 -30,60 L60,-60Z" fill={h} {...st} />;
    if (look.hat === "swept") return <path d="M80,-86 Q10,-190 -140,-122 Q-108,-96 -160,-42 Q-110,-34 -122,44 L0,0Z" fill={h} {...st} />;
    if (look.hat === "bun") return <circle cx={-46} cy={-112} r={40} fill={h} {...st} />;
    if (look.hat === "hood") return <path d="M-20,-140 Q-150,-120 -128,60 Q-110,110 -40,112 L70,60 Q120,-120 -20,-140Z" fill={c} {...st} />;
    return null;
  }
  switch (look.hat) {
    case "cap": return <g>
      <path d="M-104,4 Q-112,-34 -96,-50 L60,-44 Q20,-30 -20,-32 Q-60,-26 -72,14 Q-90,30 -104,4Z" fill={h} {...st} />
      <path d="M-112,-36 Q-120,-138 0,-140 Q112,-138 110,-40 Q0,-72 -112,-36Z" fill={c} {...st} />
      <path d="M-10,-54 Q92,-88 176,-34 Q168,-20 150,-20 Q70,-44 0,-34Z" fill={c} {...st} />
      <circle cx={42} cy={-94} r={23} fill="#f4f1e8" stroke={C.ink} strokeWidth={6} /><path d="M42,-108 v16 M33,-90 h18 l4,10 h-26Z" stroke={C.ink} strokeWidth={5} fill={C.ink} strokeLinejoin="round" />
    </g>;
    case "swept": return <g><path d="M-108,20 Q-112,-112 10,-114 Q82,-106 94,-52 Q20,-92 -38,-46 Q-76,-22 -76,26Z" fill={h} {...st} /><path d="M64,-78 Q-10,-108 -66,-44 M30,-100 Q-50,-112 -92,-34" stroke="#c9cfe6" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} /></g>;
    case "spiky": return <path d="M-108,10 L-140,-40 L-104,-50 L-122,-112 L-70,-96 L-58,-160 L-10,-112 L34,-162 L48,-104 L104,-124 L94,-54 L112,-20 Q60,-64 40,-40 L18,-66 L-10,-38 L-34,-60 L-62,-24 L-80,-34Z" fill={h} {...st} />;
    case "long": return <path d="M-110,40 Q-116,-116 4,-116 Q110,-112 108,-16 Q60,-30 30,-78 Q-10,-30 -70,-22 Q-84,10 -80,50Z" fill={h} {...st} />;
    case "bun": return <path d="M-108,14 Q-108,-112 4,-114 Q104,-110 104,-24 Q10,-30 -20,-82 Q-50,-30 -108,14Z" fill={h} {...st} />;
    case "curly": return <path d="M-104,20 a36,36 0 0 1 -14,-62 a40,40 0 0 1 36,-62 a44,44 0 0 1 78,-20 a44,44 0 0 1 76,18 a38,38 0 0 1 32,62 a30,30 0 0 1 -44,10 a32,32 0 0 1 -56,-8 a34,34 0 0 1 -62,4 a30,30 0 0 1 -46,58Z" fill={h} {...st} />;
    case "hood": return <path d="M-108,40 Q-124,-124 8,-126 Q118,-120 108,10 Q84,-78 -4,-78 Q-80,-74 -76,50Z" fill={c} {...st} />;
    case "helm": return <g><path d="M-112,30 Q-122,-124 0,-126 Q120,-124 114,-14 L78,-14 Q70,-52 0,-48 Q-60,-44 -62,46 L-108,58Z" fill={c} {...st} /><path d="M-30,-122 Q0,-196 -96,-186 Q-62,-160 -58,-112Z" fill={look.trim} {...st} /></g>;
    default: return null;
  }
};

export interface ToonProps {
  x: number; y: number; s?: number; f?: 1 | -1; pose?: Pose; face: Face; look: Look; talk?: number;
  holdF?: React.ReactNode; holdB?: React.ReactNode; // drawn at the hand, turned with the forearm
  glowHand?: string; // front hand lights up in this colour
  light?: { from: 1 | -1; rim?: string; shade?: number }; // where the light comes from on screen
  flap?: number; // cape and loose cloth, 0 still .. 1 storm
  t?: number; back?: boolean; tagFade?: number; tagLift?: number; shadow?: number; dark?: number; // dark: 0..1 toward a silhouette
}
export const Toon: React.FC<ToonProps> = ({ x, y, s = 1, f = 1, pose = P(), face, look, talk = 0, holdF, holdB, glowHand, light = { from: 1 }, flap = 0, t = 0, back, tagFade = 0, tagLift = 0, shadow, dark = 0 }) => {
  const id = React.useId().replace(/:/g, "");
  const lw = 38, aw = 30, wd = look.wide ?? 1;
  const hip: V = [pose.hx, -LEG * 2 - 14 + pose.hy];
  const legs = (h: number, k: number, side: number) => { const o: V = [hip[0] + side * 20 * wd, hip[1]]; const kn = at(o, h, LEG); return [o, kn, at(kn, h - k, LEG)] as [V, V, V]; };
  const lF = legs(pose.lF, pose.kF, 1), lB = legs(pose.lB, pose.kB, -1);
  const neck: V = [hip[0] + Math.sin(pose.lean) * TOR, hip[1] - Math.cos(pose.lean) * TOR];
  const nx = Math.cos(pose.lean), ny = Math.sin(pose.lean);
  const sh = (side: number): V => [neck[0] + side * 38 * wd * nx, neck[1] + 26 + side * 38 * wd * ny];
  const arm = (a: number, e: number, side: number) => { const o = sh(side); const el = at(o, a, UP); return [o, el, at(el, a + e, FO)] as [V, V, V]; };
  const aF = arm(pose.aF, pose.eF, 1), aB = arm(pose.aB, pose.eB, -1);
  const ht = pose.lean * 0.6 + pose.head;
  const head: V = [neck[0] + Math.sin(ht) * (R - 4), neck[1] - Math.cos(ht) * (R - 4)];
  const deg = (r: number) => (r * 180) / Math.PI;
  const sleeve = look.sleeves ?? look.top;
  const boot = (l: [V, V, V], key: string) => {
    const an = Math.atan2(l[2][0] - l[1][0], l[2][1] - l[1][1]);
    return <g key={key} transform={`translate(${l[2]}) rotate(${-deg(an) * 0.8})`}><path d="M-25,-26 L25,-26 L27,-6 Q60,-4 58,24 L-27,24Z" fill={look.boots} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" /><path d="M-23,17 H54" stroke="#000" opacity={0.35} strokeWidth={8} /></g>;
  };
  const hand = (l: [V, V, V], key: string, glow?: string) => {
    const an = Math.atan2(l[2][0] - l[1][0], l[2][1] - l[1][1]);
    const c = look.hands ?? look.skin;
    return <g key={key} transform={`translate(${l[2]}) rotate(${-deg(an)})`}>
      {glow ? <circle r={130} fill={`url(#gl${id})`} /> : null}
      <circle cx={0} cy={8} r={25} fill={glow ?? c} stroke={C.ink} strokeWidth={INK} /><path d="M14,-8 q18,-2 16,14" stroke={C.ink} strokeWidth={24} fill="none" strokeLinecap="round" /><path d="M14,-8 q18,-2 16,14" stroke={glow ?? c} strokeWidth={10} fill="none" strokeLinecap="round" />
      {glow ? <circle cx={0} cy={8} r={14} fill="#fff" opacity={0.85} /> : null}
    </g>;
  };
  const held = (l: [V, V, V], n: React.ReactNode, key: string) => { const an = Math.atan2(l[2][0] - l[1][0], l[2][1] - l[1][1]); return n ? <g key={key} transform={`translate(${l[2]}) rotate(${-deg(an)})`}>{n}</g> : null; };
  const w1 = 46 * wd, w2 = 58 * wd;
  const torso = `M${neck[0] - w1 * nx},${neck[1] + 6 - w1 * ny} Q${neck[0]},${neck[1] - 16} ${neck[0] + w1 * nx},${neck[1] + 6 + w1 * ny} L${hip[0] + w2},${hip[1] + 26} Q${hip[0]},${hip[1] + 44} ${hip[0] - w2},${hip[1] + 26}Z`;
  const wv = (k: number) => Math.sin(t * 13 + k) * 26 * flap;
  const cape = look.cape ? (
    <path d={`M${neck[0] - 50 * wd},${neck[1] + 6} Q${neck[0]},${neck[1] - 26} ${neck[0] + 46 * wd},${neck[1] + 6} L${mixn(hip[0] + 40, hip[0] - 90, flap)},${hip[1] + 60 + wv(1)} L${mixn(hip[0] + 58, hip[0] - 220, flap) + wv(2)},${mixn(-26, hip[1] + 20, flap) + wv(3)} L${hip[0] - 10 - 190 * flap},${mixn(-44, hip[1] - 20, flap) + wv(4)} L${hip[0] - 76 - 190 * flap},${mixn(-22, hip[1] - 70, flap) + wv(5)} L${hip[0] - 118 - 170 * flap},${mixn(-40, hip[1] - 100, flap) + wv(6)} Q${hip[0] - 104 - 60 * flap},${hip[1]} ${neck[0] - 50 * wd},${neck[1] + 6}Z`} fill={look.cape[back ? 0 : 1]} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
  ) : null;
  const L = light.from * f; // filter runs after the flip, so x is screen x
  void L;
  const sx = 1 / Math.sqrt(pose.sq);
  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <radialGradient id={`gl${id}`}><stop offset="0" stopColor={glowHand ?? "#fff"} stopOpacity={0.95} /><stop offset="0.4" stopColor={glowHand ?? "#fff"} stopOpacity={0.35} /><stop offset="1" stopColor={glowHand ?? "#fff"} stopOpacity={0} /></radialGradient>
        <filter id={`lit${id}`} x="-30%" y="-20%" width="160%" height="140%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={light.from * 24} dy={-12} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="sh" />
          <feFlood floodColor="#0c0820" floodOpacity={light.shade ?? 0.34} /><feComposite in2="sh" operator="in" result="shade" />
          <feOffset in="SourceAlpha" dx={-light.from * 7} dy={5} result="o2" /><feComposite in="SourceAlpha" in2="o2" operator="out" result="r" />
          <feFlood floodColor={light.rim ?? "#000"} floodOpacity={light.rim ? 0.95 : 0} /><feComposite in2="r" operator="in" result="rim" />
          <feFlood floodColor="#0a0718" floodOpacity={dark} /><feComposite in2="SourceAlpha" operator="in" result="dk" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="shade" /><feMergeNode in="dk" /><feMergeNode in="rim" /></feMerge>
        </filter>
      </defs>
      {shadow ? <ellipse cx={0} cy={18 * s} rx={130 * s * wd} ry={20 * s} fill="#000" opacity={shadow} /> : null}
      <g transform={`scale(${s})`}><g filter={`url(#lit${id})`}><g transform={`translate(0,${hip[1]}) rotate(${pose.rot * f}) translate(0,${-hip[1]}) scale(${f * sx},${pose.sq})`}>
        {back ? null : cape}
        {held(aB, holdB, "hb")}
        <Tube d={bend(...aB)} w={aw * wd} c={sleeve} />{hand(aB, "hB")}
        <Tube d={bend(...lB)} w={lw * wd} c={look.legs} />{boot(lB, "bB")}
        <Tube d={bend(...lF)} w={lw * wd} c={look.legs} />{boot(lF, "bF")}
        <path d={torso} fill={look.top} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
        {look.suit && !back ? <g fill="none"><path d={`M${neck[0] + 10},${neck[1] + 4} L${hip[0] + 12},${hip[1] + 34}`} stroke={C.ink} strokeWidth={5} opacity={0.55} /><path d={`M${(neck[0] + hip[0]) / 2 - 50 * wd},${(neck[1] + hip[1]) / 2 + 22} h${100 * wd}`} stroke={look.trim} strokeWidth={13} /></g> : null}
        {look.armor ? <g stroke={C.ink} strokeWidth={INK} strokeLinejoin="round"><path d={`M${neck[0] - 42 * wd},${neck[1] + 12} Q${neck[0]},${neck[1] - 4} ${neck[0] + 42 * wd},${neck[1] + 12} L${neck[0] + 46 * wd},${neck[1] + 78} Q${(neck[0] + hip[0]) / 2},${neck[1] + 122} ${neck[0] - 48 * wd},${neck[1] + 78}Z`} fill={look.armor[0]} /><path d={`M${neck[0] - 34 * wd},${neck[1] + 60} Q${neck[0]},${neck[1] + 84} ${neck[0] + 36 * wd},${neck[1] + 60}`} fill="none" stroke={look.armor[1]} strokeWidth={9} /></g> : null}
        {look.belt ? <path d={`M${hip[0] - 54 * wd},${hip[1] - 2} Q${hip[0]},${hip[1] + 12} ${hip[0] + 54 * wd},${hip[1] - 2}`} stroke={look.belt} strokeWidth={17} fill="none" /> : null}
        {look.tag && !back ? <g transform={`translate(${neck[0] * 0.75 + hip[0] * 0.25 + 4},${neck[1] * 0.72 + hip[1] * 0.28 - tagLift * 20}) rotate(${deg(pose.lean) - tagLift * 24}) scale(${f},1)`}><NameTag name={look.tag} lv={look.lv} fade={tagFade} /></g> : null}
        {back ? cape : null}
        <g transform={`translate(${head}) rotate(${deg(ht)})`}>
          <Hair look={look} back />
          {look.scarf ? <g fill={look.scarf} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round"><path d={`M-40,96 Q-120,${110 + wv(2) * 0.4} ${-150 - 70 * flap},${168 - 90 * flap + wv(1)} L${-120 - 70 * flap},${206 - 90 * flap + wv(1)} Q-70,150 -14,124Z`} /></g> : null}
          <ellipse rx={R} ry={R * 0.97} fill={back ? look.hair ?? look.skin : look.skin} stroke={C.ink} strokeWidth={INK} />
          {back ? null : <><FaceArt face={face} talk={talk} />{face.shade ? <path d={`M-${R},8 A${R},${R} 0 0 1 ${R},8 Q0,40 -${R},8Z`} fill="#120a24" opacity={face.shade} /> : null}</>}
          {look.goatee && !back ? <path d={`M${(face.gx ?? 0.4) * 34 - 24},72 Q${(face.gx ?? 0.4) * 34},62 ${(face.gx ?? 0.4) * 34 + 24},72 L${(face.gx ?? 0.4) * 34 + 6},132Z`} fill={look.goatee} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" /> : null}
          <Hair look={look} />
          {look.scarf ? <path d="M-70,92 Q0,128 70,92 Q92,114 66,134 Q0,162 -66,134 Q-92,114 -70,92Z" fill={look.scarf} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" /> : null}
        </g>
        {held(aF, holdF, "hf")}
        <Tube d={bend(...aF)} w={aw * wd} c={sleeve} />
        {look.armor ? [aF[0], aB[0]].map((p, i) => <path key={i} d={`M${p[0] - 44},${p[1] + 20} Q${p[0] - 46},${p[1] - 42} ${p[0]},${p[1] - 42} Q${p[0] + 46},${p[1] - 42} ${p[0] + 44},${p[1] + 20} Q${p[0]},${p[1] + 2} ${p[0] - 44},${p[1] + 20}Z`} fill={look.armor![0]} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />) : null}
        {hand(aF, "hF", glowHand)}
      </g></g></g>
    </g>
  );
};
const mixn = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where a hand is on the page, so a prop or another person can be put exactly in it. */
export const handAt = (x: number, y: number, s: number, f: 1 | -1, p: Pose, front = true, wd = 1): V => {
  const hip: V = [p.hx, -LEG * 2 - 14 + p.hy], q = front ? 1 : -1, a = front ? p.aF : p.aB, e = front ? p.eF : p.eB;
  const n: V = [hip[0] + Math.sin(p.lean) * TOR + q * 38 * wd * Math.cos(p.lean), hip[1] - Math.cos(p.lean) * TOR + 26 + q * 38 * wd * Math.sin(p.lean)];
  const h = at(at(n, a, UP), a + e, FO), px = (h[0] / Math.sqrt(p.sq)) * f, py = (h[1] - hip[1]) * p.sq, r = (p.rot * f * Math.PI) / 180;
  return [x + s * (px * Math.cos(r) - py * Math.sin(r)), y + s * (hip[1] + px * Math.sin(r) + py * Math.cos(r))];
};

export const LOOK: Record<string, Look> = {
  milo: { skin: "#ffe0c2", top: "#3f6ea6", trim: "#ffd35c", legs: "#355f91", boots: "#4b3a33", hair: "#6b4226", hat: "cap", hatColor: "#2f5a8c", suit: true, tag: "MILO" },
  june: { skin: "#ffe0c2", top: "#e9e3d2", trim: "#ffd35c", legs: "#54607d", boots: "#4b3a33", hair: "#a8452c", hat: "long", scarf: "#ffcf3a", belt: "#6b4a30" },
  kid: { skin: "#ffe0c2", top: "#a89a84", trim: "#84765f", legs: "#6d6252", boots: "#4b3a33", hair: "#6b4226", hat: "spiky", belt: "#6b4a30" },
  captain: { skin: "#f6d3b3", top: "#33304a", trim: "#e6b545", legs: "#262338", boots: "#1c1a28", hair: "#262238", hat: "swept", cape: ["#a01f35", "#6d1226"], armor: ["#575273", "#e6b545"], goatee: "#1d1a26", wide: 1.18, belt: "#e6b545" },
  knight: { skin: "#ffe0c2", top: "#c24545", trim: "#ffd35c", legs: "#7a3030", boots: "#5b5f70", hair: "#e8b64c", hat: "helm", hatColor: "#b9c2d3", armor: ["#b9c2d3", "#c24545"] },
  mage: { skin: "#8a5a3c", top: "#6b45b5", trim: "#ffd35c", legs: "#4a2f80", boots: "#2f2150", hair: "#2a1a18", hat: "curly", belt: "#ffd35c" },
  archer: { skin: "#ffe0c2", top: "#3f9362", trim: "#ffd35c", legs: "#5a4634", boots: "#4b3a33", hair: "#d9b25a", hat: "bun", belt: "#5a3b24" },
  brute: { skin: "#d9a27a", top: "#c77a2e", trim: "#ffd35c", legs: "#6d4522", boots: "#3b2a20", hair: "#2a2020", hat: "spiky", wide: 1.35, belt: "#3b2a20" },
  healer: { skin: "#ffe0c2", top: "#f0ead9", trim: "#e2574c", legs: "#cfc6b0", boots: "#8a6a4a", hair: "#7a4a6a", hat: "bun", belt: "#e2574c" },
};
