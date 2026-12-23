import React from "react";
import { C } from "./style";

/**
 * Stick-figure rig (flat SVG).
 * Angles in radians: 0 = hanging straight down, + = toward the facing direction.
 * Elbow/knee are relative bends: forearm = sh + el, shin = hip - knee.
 */
export type Limb = readonly [number, number];
export interface Pose {
  armF: Limb; // front arm (the RIGHT arm, carries the red band)
  armB: Limb;
  legF: Limb;
  legB: Limb;
  lean: number; // torso lean forward
  headTilt?: number;
}

export interface Look {
  body: string; // torso / limbs color
  limbs?: string; // arms color if different
  band?: boolean; // red forearm band (YOU)
  headlamp?: boolean;
  bun?: boolean;
  helmet?: boolean;
  cap?: string; // peaked uniform cap color
  hair?: string; // hair/bun color (default brown)
  glasses?: boolean;
  skin?: string; // head color (zombies: grey-green)
  blankEyes?: boolean; // white eyes, no pupils (zombies)
  shortHair?: string; // short hair cap color (June)
  tie?: string; // necktie color (Marco)
  flatCap?: string; // flat cap color (Walt)
  hearingAid?: boolean;
  hood?: string; // hoodie hood color (rim behind the head)
  // Proportions and outfit (cartoon style)
  limbW?: number; // limb thickness (default 25). Thin cartoon limbs: ~12-14
  headScale?: number; // head size multiplier (default 1). Big cartoon heads: ~1.5-1.7
  legs?: string; // leg color if different from body (e.g. skin under a tunic)
  outfit?: string; // draws a tunic / shirt shape over the torso in this color
  outfitTrim?: string; // darker hem band on the outfit
  outfitLength?: number; // how far the outfit covers the thighs, 0..1 (default 0.35)
  // Face
  mouth?: "flat" | "smile" | "frown" | "open" | "smirk" | "shock" | "grin" | "fake_sad";
  // Costume parts (series characters)
  workCap?: string; // soft janitor cap with a visor and badge
  coverall?: string; // reflective stripe colour: draws a one piece work suit (pair with limbs / legs in the suit colour)
  legW?: number; // leg thickness if different from limbW (baggy trousers, heavy boots)
  gloves?: string;
  boots?: string;
  cape?: { color: string; lining: string };
  armor?: { plate: string; trim: string }; // breastplate and big shoulder plates
  sweptHair?: { color: string; streak: string }; // tall swept back hair
  topknot?: string;
  goatee?: string;
  moustache?: string;
  shorts?: string; // boxer shorts colour, seen when pantsDown
  browLift?: number; // 1 = brows shot way up over the hairline or cap (caught lying)
  torn?: boolean; // after the pit: front sleeve bitten off, slime on him
  bare?: boolean; // both sleeves gone
  capCut?: boolean; // the top of the work cap is sliced off
  wideEyes?: boolean; // big white eyes with small pupils: shock and fear
  brows?: number; // -1 angry, 0 neutral, 1 worried. Leave undefined for no brows.
}


const L = { thigh: 128, shin: 126, torso: 190, neck: 18, upper: 104, fore: 100, head: 68 };
const LIMB_W = 25;
const INK = 7;

export const STAND: Pose = { armF: [0.08, 0.05], armB: [-0.08, 0.05], legF: [0.06, 0], legB: [-0.06, 0], lean: 0 };

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const ml = (x: Limb, y: Limb): Limb => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    armF: ml(a.armF, b.armF),
    armB: ml(a.armB, b.armB),
    legF: ml(a.legF, b.legF),
    legB: ml(a.legB, b.legB),
    lean: m(a.lean, b.lean),
    headTilt: m(a.headTilt ?? 0, b.headTilt ?? 0),
  };
};

const THIGH_SWING = 0.3; // rad at amp 1 — short, calm scissor steps calm and upright
const LEG_LEN = 254;

/**
 * Smooth walk cycle (phase in cycles). Legs stay nearly straight; only the leg swinging
 * forward softly bends its knee (peak at mid-swing), so the body glides instead of squatting.
 */
export const walk = (phase: number, amp = 1): Pose => {
  const a = phase * Math.PI * 2;
  const knee = (x: number) => 0.55 * amp * Math.max(0, Math.cos(x)) ** 2;
  return {
    legF: [THIGH_SWING * amp * Math.sin(a), knee(a)],
    legB: [THIGH_SWING * amp * Math.sin(a + Math.PI), knee(a + Math.PI)],
    armF: [-0.26 * amp * Math.sin(a), 0.18],
    armB: [0.26 * amp * Math.sin(a), 0.18],
    lean: 0.03 * amp,
  };
};

/** Ground distance covered by one walk cycle (two steps) — drive phase = distance / walkCycle(). */
export const walkCycle = (amp = 1, scale = 1) => 4 * LEG_LEN * Math.sin(THIGH_SWING * amp) * scale;

/**
 * Walk from x0 along dir, covering `dist` px. Amplitude eases to 0 over the last `settle` px
 * before `total` so the character comes to a natural stop with feet together.
 */
export const walkTo = (x0: number, dir: 1 | -1, dist: number, total: number, { amp = 1, scale = 1, settle = 70 } = {}) => {
  const fade = Math.max(0, Math.min(1, (total - dist) / settle));
  const a = amp * Math.sqrt(fade);
  return { x: x0 + dir * dist, pose: walk(dist / walkCycle(amp, scale), a) };
};

type P = [number, number];
const seg = (o: P, ang: number, len: number, f: number): P => [o[0] + Math.sin(ang) * len * f, o[1] + Math.cos(ang) * len];

/** Two-bone IK: joint placed so the chain end lands on t (clamped to reach). bend = +1 clockwise. */
const ik = (o: P, t: P, a: number, b: number, bend: number): P[] => {
  const dx = t[0] - o[0];
  const dy = t[1] - o[1];
  const d = Math.min(Math.hypot(dx, dy), a + b - 0.5);
  const base = Math.atan2(dy, dx);
  const alpha = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const ang = base + bend * alpha;
  const j: P = [o[0] + Math.cos(ang) * a, o[1] + Math.sin(ang) * a];
  return [o, j, [o[0] + Math.cos(base) * d, o[1] + Math.sin(base) * d]];
};

/** Distance-driven walk phase so feet don't slide: one cycle ≈ 2 strides. */
export const strideCycles = (distancePx: number, scale = 1, amp = 1) => distancePx / (430 * scale * amp);

/** How far the lowest foot hangs under the hip for a pose (character units). */
export const hipHeight = (p: Pose) => {
  const leg = (l: Limb) => Math.cos(l[0]) * L.thigh + Math.cos(l[0] - l[1]) * L.shin;
  return Math.max(leg(p.legF), leg(p.legB));
};

/** World-space contact targets (same coords as x/floor). */
export interface Reach {
  handF?: P;
  handB?: P;
  footF?: P;
  footB?: P;
}

interface StickProps {
  x: number; // feet center x (px)
  floor: number; // floor y (px) — feet are planted here
  hip?: P; // pin the hip in world px instead of floor-anchoring (climbing, crouching)
  scale?: number;
  facing?: 1 | -1;
  pose?: Pose;
  reach?: Reach;
  holdF?: React.ReactNode; // drawn at the front hand (local px, hand at 0,0)
  holdB?: React.ReactNode;
  look: Look;
  eyesClosed?: boolean;
  lookAt?: number; // -1..1 eye shift
  lampAngle?: number; // headlamp cone direction (0 = horizontal forward, + = down)
  hideLegs?: boolean;
  rot?: number; // degrees, turns the whole body around the hip (falls, slips). Use with hip.
  back?: boolean; // seen from behind (over the shoulder shots): no face
  noodle?: number; // frame number: both arms hang to the floor like wet noodles
  belt?: React.ReactNode; // drawn at the waist (local px, belt centre at 0,0)
  pantsDown?: boolean;
}

export const Stick: React.FC<StickProps> = ({
  x, floor, hip: hipWorld, scale = 1, facing = 1, pose = STAND, reach = {}, holdF, holdB, look, eyesClosed, lookAt = 0.5, lampAngle = 0.12, hideLegs, rot = 0, back, belt, pantsDown, noodle,
}) => {
  const f = facing;
  // Hip at origin; compute feet, then lift so the lowest foot touches the floor (unless hip is pinned).
  const hip: P = [0, 0];
  const legPts = (lg: Limb) => {
    const knee = seg(hip, lg[0], L.thigh, f);
    return [hip, knee, seg(knee, lg[0] - lg[1], L.shin, f)] as P[];
  };
  const fkF = legPts(pose.legF);
  const fkB = legPts(pose.legB);
  const lowest = hipWorld ? 0 : Math.max(fkF[2][1], fkB[2][1]);
  const origin: P = hipWorld ?? [x, floor - lowest * scale];
  const local = (t: P): P => [(t[0] - origin[0]) / scale, (t[1] - origin[1]) / scale];
  const lF = reach.footF ? ik(hip, local(reach.footF), L.thigh, L.shin, -f) : fkF;
  const lB = reach.footB ? ik(hip, local(reach.footB), L.thigh, L.shin, -f) : fkB;
  const neck: P = [Math.sin(pose.lean) * L.torso * f, -Math.cos(pose.lean) * L.torso];
  const shoulder: P = [neck[0] - Math.sin(pose.lean) * 14 * f, neck[1] + 14];
  const armPts = (a: Limb) => {
    const el = seg(shoulder, a[0], L.upper, f);
    return [shoulder, el, seg(el, a[0] + a[1], L.fore, f)] as P[];
  };
  const aF = reach.handF ? ik(shoulder, local(reach.handF), L.upper, L.fore, f) : armPts(pose.armF);
  const aB = reach.handB ? ik(shoulder, local(reach.handB), L.upper, L.fore, f) : armPts(pose.armB);
  const tilt = pose.headTilt ?? 0;
  const r = L.head * (look.headScale ?? 1);
  const lw = look.limbW ?? LIMB_W;
  const head: P = [neck[0] + Math.sin(pose.lean + tilt) * (L.neck + r) * f, neck[1] - Math.cos(pose.lean + tilt) * (L.neck + r)];
  const armColor = look.limbs ?? look.body;
  const d = (pts: P[]) => `M${pts.map((p) => p.join(",")).join("L")}`;

  const limb = (pts: P[], color: string, key: string, band = false, lw = look.limbW ?? LIMB_W) => {
    const [a, b, c] = pts;
    const bandA: P = [b[0] + (c[0] - b[0]) * 0.3, b[1] + (c[1] - b[1]) * 0.3];
    const bandB: P = [b[0] + (c[0] - b[0]) * 0.72, b[1] + (c[1] - b[1]) * 0.72];
    return (
      <g key={key}>
        <path d={d([a, b, c])} stroke={C.ink} strokeWidth={lw + INK * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d([a, b, c])} stroke={color} strokeWidth={lw} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {band ? <path d={d([bandA, bandB])} stroke={C.alertRed} strokeWidth={lw} strokeLinecap="round" /> : null}
      </g>
    );
  };

  /** Arm that quit: a long wobbly noodle that dangles to the shins. */
  const noodleArm = (side: 1 | -1, key: string) => {
    const end = 128;
    const w = (k: number) => Math.sin((noodle ?? 0) / 6 + k) * 13;
    const px = shoulder[0] + side * 34;
    const path = `M${shoulder[0]},${shoulder[1]} C${px + side * 64},${shoulder[1] + 40} ${px + side * 12 + w(0)},${shoulder[1] + 90} ${px + side * 56 + w(1)},${shoulder[1] + 160} S${px + side * 30 + w(2)},${end - 50} ${px + side * 70 + w(3)},${end}`;
    return (
      <g key={key} fill="none" strokeLinecap="round">
        <path d={path} stroke={C.ink} strokeWidth={lw * 0.8 + INK * 2} /><path d={path} stroke={armColor} strokeWidth={lw * 0.8} />
        <ellipse cx={px + side * 72 + w(3)} cy={end + 16} rx={lw * 0.8} ry={lw * 1.15} fill={look.gloves ?? look.skin ?? C.skin} stroke={C.ink} strokeWidth={INK * 0.9} />
      </g>
    );
  };

  const leg = (pts: P[], key: string) => {
    const w = look.legW ?? lw;
    const foot = pts[2];
    const shin = pts[1];
    const ang = Math.atan2(foot[0] - shin[0], foot[1] - shin[1]); // 0 = straight down
    const deg = (-ang * 180) / Math.PI;
    return (
      <g key={`g${key}`}>
        {limb(pts, pantsDown ? C.skin : look.legs ?? look.body, key, false, pantsDown ? 14 : w)}
        {pantsDown ? <path d={`M-30,-44 Q0,-58 30,-44 L36,-6 L-36,-6Z`} transform={`translate(${foot[0]},${foot[1]}) rotate(${deg})`} fill={look.legs ?? look.body} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" /> : null}
        {look.boots ? <path d={`M${-w * 0.75},-34 L${w * 0.75},-34 L${w * 0.8},-14 Q${w * 0.8 + 26 * f},-12 ${w * 0.8 + 26 * f},10 L${-w * 0.8 + (f < 0 ? -26 : 0)},10 Q${-w * 0.8 + (f < 0 ? -26 : 0)},-12 ${-w * 0.8},-14Z`} transform={`translate(${foot[0]},${foot[1]}) rotate(${deg})`} fill={look.boots} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" /> : null}
      </g>
    );
  };

  const eyeDX = (lookAt * 0.22) * r * f;
  const lampDir = { x: Math.cos(lampAngle) * f, y: Math.sin(lampAngle) };
  const lampP: P = [head[0] + r * 0.82 * f, head[1] - r * 0.28];

  return (
    <g transform={`translate(${origin[0]},${origin[1]}) rotate(${rot}) scale(${scale})`}>
      {look.cape ? <Cape neck={neck} f={f} sway={pose.lean * 60 + (pose.legF[0] - pose.legB[0]) * 14} cape={look.cape} /> : null}
      {look.headlamp ? (
        <polygon
          points={`${lampP[0]},${lampP[1] - 6} ${lampP[0] + (lampDir.x * 900 - lampDir.y * 260 * f)},${lampP[1] + lampDir.y * 900 - 260 * Math.cos(lampAngle)} ${lampP[0] + (lampDir.x * 900 + lampDir.y * 260 * f)},${lampP[1] + lampDir.y * 900 + 260 * Math.cos(lampAngle)} ${lampP[0]},${lampP[1] + 6}`}
          fill="url(#lampCone)"
          style={{ mixBlendMode: "screen" }}
        />
      ) : null}
      {holdB ? <g transform={`translate(${aB[2][0]},${aB[2][1]})`}>{holdB}</g> : null}
      {noodle !== undefined ? noodleArm(-f as 1 | -1, "aB") : limb(aB, look.bare ? look.skin ?? C.skin : armColor, "aB")}
      {look.gloves && noodle === undefined ? <Glove p={aB[2]} color={look.gloves} w={lw} /> : null}
      {hideLegs ? null : leg(lB, "lB")}
      {look.outfit ? null : limb([hip, [(hip[0] + neck[0]) / 2, (hip[1] + neck[1]) / 2], neck], look.body, "torso")}
      {hideLegs ? null : leg(lF, "lF")}
      {pantsDown ? <path d={`M-58,-10 L58,-10 L66,66 L6,66 L0,34 L-6,66 L-66,66Z`} fill={look.shorts ?? "#f4f1e8"} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" /> : null}
      {pantsDown ? [[-36, 34], [36, 22], [-14, 12], [30, 50]].map(([a, b], i) => <circle key={`dot${i}`} cx={a} cy={b} r={7} fill="#e2574c" />) : null}
      {look.outfit ? <Outfit hip={hip} neck={neck} color={look.outfit} trim={look.outfitTrim} length={pantsDown ? -0.1 : look.outfitLength ?? 0.35} lw={lw} /> : null}
      {look.coverall ? <CoverallTrim hip={hip} neck={neck} color={look.coverall} f={f} back={back} /> : null}
      {look.armor ? <Armor neck={neck} hip={hip} {...look.armor} back={back} /> : null}
      {belt ? <g transform="translate(0,2)">{belt}</g> : null}
      {look.tie ? (
        <path d={`M${neck[0]},${neck[1] + 6} L${neck[0] - 9},${neck[1] + 30} L${neck[0] + (hip[0] - neck[0]) * 0.45},${neck[1] + (hip[1] - neck[1]) * 0.55} L${neck[0] + 9},${neck[1] + 30}Z`} fill={look.tie} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      ) : null}
      <line x1={neck[0]} y1={neck[1]} x2={head[0]} y2={head[1]} stroke={C.ink} strokeWidth={lw + INK * 2} strokeLinecap="round" />
      <line x1={neck[0]} y1={neck[1]} x2={head[0]} y2={head[1]} stroke={look.outfit ? armColor : look.body} strokeWidth={Math.max(4, lw - 4)} strokeLinecap="round" />
      {back && look.cape ? <Cape neck={neck} f={f} sway={0} cape={{ color: look.cape.color, lining: look.cape.color }} /> : null}
      {/* head */}
      {look.sweptHair ? (
        <path d={`M${head[0] + r * 0.8 * f},${head[1] - r * 0.75} Q${head[0] + r * 0.1 * f},${head[1] - r * 1.75} ${head[0] - r * 1.35 * f},${head[1] - r * 1.05} Q${head[0] - r * 1.0 * f},${head[1] - r * 0.85} ${head[0] - r * 1.5 * f},${head[1] - r * 0.35} Q${head[0] - r * 1.0 * f},${head[1] - r * 0.2} ${head[0] - r * 1.12 * f},${head[1] + r * 0.45} L${head[0]},${head[1]}Z`} fill={look.sweptHair.color} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
      ) : null}
      {look.topknot ? <path d={`M${head[0] - r * 0.3},${head[1] - r * 0.85} Q${head[0] - r * 0.75 * f},${head[1] - r * 1.75} ${head[0] + r * 0.05 * f},${head[1] - r * 1.45} Q${head[0] + r * 0.6 * f},${head[1] - r * 1.6} ${head[0] + r * 0.3},${head[1] - r * 0.85}Z`} fill={look.topknot} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" /> : null}
      {look.hood ? (
        <path d={`M${head[0] - r * 1.05 * f},${head[1] + r * 0.2} A${r * 1.12},${r * 1.12} 0 0 1 ${head[0] + r * 0.2 * f},${head[1] - r * 1.1} L${head[0] - r * 0.1 * f},${head[1] + r * 0.9}Z`} fill={look.hood} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
      ) : null}
      {look.bun ? <circle cx={head[0] - r * 0.15 * f} cy={head[1] - r * 1.02} r={r * 0.36} fill={look.hair ?? C.hair} stroke={C.ink} strokeWidth={INK} /> : null}
      <circle cx={head[0]} cy={head[1]} r={r} fill={look.skin ?? C.skin} stroke={C.ink} strokeWidth={INK} />
      {look.bun ? (
        <path d={`M${head[0] - r * 0.98},${head[1] - r * 0.05} A${r},${r} 0 0 1 ${head[0] + r * 0.98},${head[1] - r * 0.12} Q${head[0] + r * 0.2},${head[1] - r * 0.62} ${head[0] - r * 0.98},${head[1] - r * 0.05}Z`} fill={look.hair ?? C.hair} stroke={C.ink} strokeWidth={INK * 0.7} />
      ) : null}
      {back ? <circle cx={head[0]} cy={head[1]} r={r} fill={look.sweptHair?.color ?? look.topknot ?? look.shortHair ?? look.hood ?? look.hair ?? C.hair} stroke={C.ink} strokeWidth={INK} /> : null}
      {back && look.sweptHair ? <path d={`M${head[0] - r * 0.1},${head[1] - r * 0.95} Q${head[0] - r * 0.45 * f},${head[1]} ${head[0] - r * 0.2 * f},${head[1] + r * 0.8} M${head[0] + r * 0.5 * f},${head[1] - r * 0.6} Q${head[0] + r * 0.3 * f},${head[1]} ${head[0] + r * 0.4 * f},${head[1] + r * 0.6}`} fill="none" stroke={look.sweptHair.streak} strokeWidth={r * 0.08} strokeLinecap="round" opacity={0.7} /> : null}
      {look.sweptHair && !back ? (
        <g>
          <path d={`M${head[0] - r * 1.02 * f},${head[1] + r * 0.2} Q${head[0] - r * 1.0 * f},${head[1] - r * 1.05} ${head[0] + r * 0.1 * f},${head[1] - r * 1.04} Q${head[0] + r * 0.75 * f},${head[1] - r * 0.95} ${head[0] + r * 0.86 * f},${head[1] - r * 0.52} Q${head[0] + r * 0.2 * f},${head[1] - r * 0.85} ${head[0] - r * 0.35 * f},${head[1] - r * 0.45} Q${head[0] - r * 0.7 * f},${head[1] - r * 0.25} ${head[0] - r * 0.72 * f},${head[1] + r * 0.22}Z`} fill={look.sweptHair.color} stroke={C.ink} strokeWidth={INK * 0.8} strokeLinejoin="round" />
          <path d={`M${head[0] + r * 0.55 * f},${head[1] - r * 0.86} Q${head[0] - r * 0.2 * f},${head[1] - r * 1.05} ${head[0] - r * 0.86 * f},${head[1] - r * 0.3}`} fill="none" stroke={look.sweptHair.streak} strokeWidth={r * 0.13} strokeLinecap="round" />
        </g>
      ) : null}
      {look.topknot && !back ? <path d={`M${head[0] - r * 0.98},${head[1] - r * 0.2} A${r},${r} 0 0 1 ${head[0] + r * 0.98},${head[1] - r * 0.2} Q${head[0]},${head[1] - r * 0.78} ${head[0] - r * 0.98},${head[1] - r * 0.2}Z`} fill={look.topknot} stroke={C.ink} strokeWidth={INK * 0.8} strokeLinejoin="round" /> : null}
      {look.cap ? (
        <g>
          <path d={`M${head[0] - r * 0.95},${head[1] - r * 0.38} L${head[0] - r * 0.85},${head[1] - r * 1.08} L${head[0] + r * 0.85},${head[1] - r * 1.08} L${head[0] + r * 0.95},${head[1] - r * 0.38}Z`} fill={look.cap} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
          <path d={`M${head[0] + r * 0.2 * f},${head[1] - r * 0.4} L${head[0] + r * 1.35 * f},${head[1] - r * 0.3}`} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <rect x={head[0] - r * 0.22} y={head[1] - r * 0.9} width={r * 0.44} height={r * 0.26} fill="#c9a24a" stroke={C.ink} strokeWidth={3} />
        </g>
      ) : null}
      {look.shortHair ? (
        <path d={`M${head[0] - r * 1.02},${head[1] + r * 0.05} A${r * 1.03},${r * 1.03} 0 0 1 ${head[0] + r * 1.02},${head[1] - r * 0.05} Q${head[0] + r * 0.55 * f},${head[1] - r * 0.55} ${head[0] - r * 0.2 * f},${head[1] - r * 0.45} Q${head[0] - r * 0.8 * f},${head[1] - r * 0.35} ${head[0] - r * 1.02},${head[1] + r * 0.05}Z`} fill={look.shortHair} stroke={C.ink} strokeWidth={INK * 0.8} strokeLinejoin="round" />
      ) : null}
      {look.workCap ? (
        // brows shooting up (caught lying) push the cap up with them
        <g transform={look.browLift ? `translate(0,${-r * 0.42 * look.browLift}) rotate(${-7 * f},${head[0]},${head[1] - r})` : undefined}>
          {look.capCut ? <path d={`M${head[0] - r * 0.7},${head[1] - r * 0.7} l${r * 0.1},${-r * 0.62} l${r * 0.24},${r * 0.3} l${r * 0.14},${-r * 0.5} l${r * 0.26},${r * 0.44} l${r * 0.3},${-r * 0.4} l${r * 0.1},${r * 0.62}Z`} fill={look.shortHair ?? C.hair} stroke={C.ink} strokeWidth={INK * 0.8} strokeLinejoin="round" /> : null}
          <path d={look.capCut ? `M${head[0] - r * 1.06},${head[1] - r * 0.28} L${head[0] - r * 1.0},${head[1] - r * 0.78} L${head[0] + r * 1.0},${head[1] - r * 0.72} L${head[0] + r * 1.06},${head[1] - r * 0.28} Q${head[0]},${head[1] - r * 0.52} ${head[0] - r * 1.06},${head[1] - r * 0.28}Z` : `M${head[0] - r * 1.06},${head[1] - r * 0.28} Q${head[0] - r * 1.1},${head[1] - r * 1.22} ${head[0]},${head[1] - r * 1.24} Q${head[0] + r * 1.1},${head[1] - r * 1.22} ${head[0] + r * 1.06},${head[1] - r * 0.28} Q${head[0]},${head[1] - r * 0.52} ${head[0] - r * 1.06},${head[1] - r * 0.28}Z`} fill={look.workCap} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
          {back ? null : (
            <g>
              <path d={`M${head[0] - r * 0.1 * f},${head[1] - r * 0.44} Q${head[0] + r * 0.9 * f},${head[1] - r * 0.62} ${head[0] + r * 1.62 * f},${head[1] - r * 0.2} Q${head[0] + r * 0.9 * f},${head[1] - r * 0.2} ${head[0] + r * 0.0 * f},${head[1] - r * 0.28}Z`} fill={look.workCap} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
              <circle cx={head[0] + r * 0.32 * f} cy={head[1] - r * 0.82} r={r * 0.23} fill="#f4f1e8" stroke={C.ink} strokeWidth={4} />
              <text x={head[0] + r * 0.32 * f} y={head[1] - r * 0.7} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={r * 0.34} fill={C.ink}>F</text>
            </g>
          )}
        </g>
      ) : null}
      {look.flatCap ? (
        <g>
          <path d={`M${head[0] - r * 0.98},${head[1] - r * 0.3} Q${head[0] - r * 0.6},${head[1] - r * 1.18} ${head[0] + r * 0.7 * f},${head[1] - r * 0.9} L${head[0] + r * 1.3 * f},${head[1] - r * 0.45} L${head[0] + r * 0.9 * f},${head[1] - r * 0.35}Z`} fill={look.flatCap} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
        </g>
      ) : null}
      {look.hearingAid ? <circle cx={head[0] - r * 0.55 * f} cy={head[1] + r * 0.12} r={r * 0.13} fill="#d9b38c" stroke={C.ink} strokeWidth={3} /> : null}
      {look.helmet ? (
        <path d={`M${head[0] - r * 1.08},${head[1] - r * 0.08} A${r * 1.08},${r * 1.08} 0 0 1 ${head[0] + r * 1.08},${head[1] - r * 0.08}Z`} fill={C.oliveDark} stroke={C.ink} strokeWidth={INK} />
      ) : null}
      {back ? null : <g>
      {eyesClosed ? (
        [-1, 1].map((s) => (
          <path key={s} d={`M${head[0] + eyeDX + s * r * 0.26 - 11},${head[1]} q11,10 22,0`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))
      ) : (
        look.wideEyes
          ? [-1, 1].map((s) => <g key={s}><ellipse cx={head[0] + eyeDX + s * r * 0.29} cy={head[1] - r * 0.02} rx={r * 0.25} ry={r * 0.3} fill="#ffffff" stroke={C.ink} strokeWidth={Math.max(4, r * 0.055)} /><circle cx={head[0] + eyeDX + s * r * 0.29 + f * lookAt * r * 0.09} cy={head[1] + r * 0.02} r={r * 0.085} fill={C.ink} /></g>)
          : look.blankEyes
          ? [-1, 1].map((s) => <circle key={s} cx={head[0] + eyeDX + s * r * 0.24} cy={head[1] + r * 0.02} r={r * 0.15} fill="#f4f6ec" stroke={C.ink} strokeWidth={4} />)
          : [-1, 1].map((s) => <circle key={s} cx={head[0] + eyeDX + s * r * 0.24} cy={head[1] + r * 0.02} r={r * 0.105} fill={C.ink} />)
      )}
      {look.glasses ? (
        <g>
          {[-1, 1].map((g) => <circle key={`g${g}`} cx={head[0] + eyeDX + g * r * 0.24} cy={head[1] + r * 0.02} r={r * 0.2} fill="none" stroke={C.ink} strokeWidth={5} />)}
          <line x1={head[0] + eyeDX - r * 0.04} y1={head[1]} x2={head[0] + eyeDX + r * 0.04} y2={head[1]} stroke={C.ink} strokeWidth={4} />
        </g>
      ) : null}
      {look.goatee ? <path d={`M${head[0] + eyeDX - r * 0.2},${head[1] + r * 0.62} Q${head[0] + eyeDX},${head[1] + r * 0.54} ${head[0] + eyeDX + r * 0.2},${head[1] + r * 0.62} L${head[0] + eyeDX + r * 0.04 * f},${head[1] + r * 1.22}Z`} fill={look.goatee} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" /> : null}
      {look.moustache ? <path d={`M${head[0] + eyeDX},${head[1] + r * 0.2} Q${head[0] + eyeDX + r * 0.5},${head[1] + r * 0.12} ${head[0] + eyeDX + r * 0.62},${head[1] + r * 0.52} Q${head[0] + eyeDX + r * 0.25},${head[1] + r * 0.46} ${head[0] + eyeDX},${head[1] + r * 0.34} Q${head[0] + eyeDX - r * 0.25},${head[1] + r * 0.46} ${head[0] + eyeDX - r * 0.62},${head[1] + r * 0.52} Q${head[0] + eyeDX - r * 0.5},${head[1] + r * 0.12} ${head[0] + eyeDX},${head[1] + r * 0.2}Z`} fill={look.moustache} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /> : null}
      {look.mouth === "grin" ? <g strokeLinejoin="round">
          <path d={`M${head[0] + eyeDX - r * 0.52},${head[1] + r * 0.24} Q${head[0] + eyeDX},${head[1] + r * 0.4} ${head[0] + eyeDX + r * 0.52},${head[1] + r * 0.2} Q${head[0] + eyeDX + r * 0.42},${head[1] + r * 0.8} ${head[0] + eyeDX},${head[1] + r * 0.8} Q${head[0] + eyeDX - r * 0.44},${head[1] + r * 0.78} ${head[0] + eyeDX - r * 0.52},${head[1] + r * 0.24}Z`} fill="#fff" stroke={C.ink} strokeWidth={r * 0.07} />
          <path d={`M${head[0] + eyeDX - r * 0.45},${head[1] + r * 0.5} Q${head[0] + eyeDX},${head[1] + r * 0.62} ${head[0] + eyeDX + r * 0.46},${head[1] + r * 0.48}`} fill="none" stroke={C.ink} strokeWidth={r * 0.035} />
        </g>
      : look.mouth === "fake_sad" ? <path d={`M${head[0] + eyeDX - r * 0.36},${head[1] + r * 0.62} Q${head[0] + eyeDX - r * 0.2},${head[1] + r * 0.3} ${head[0] + eyeDX},${head[1] + r * 0.4} T${head[0] + eyeDX + r * 0.36},${head[1] + r * 0.6}`} fill="none" stroke={C.ink} strokeWidth={r * 0.08} strokeLinecap="round" />
      : look.mouth === "shock" ? <path d={`M${head[0] + eyeDX - r * 0.2},${head[1] + r * 0.46} Q${head[0] + eyeDX},${head[1] + r * 0.18} ${head[0] + eyeDX + r * 0.2},${head[1] + r * 0.46} Q${head[0] + eyeDX},${head[1] + r * 0.92} ${head[0] + eyeDX - r * 0.2},${head[1] + r * 0.46}Z`} fill="#5b1f2b" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      : look.mouth === "smirk" ? <path d={`M${head[0] + eyeDX - r * 0.2 * f},${head[1] + r * 0.42} Q${head[0] + eyeDX + r * 0.12 * f},${head[1] + r * 0.52} ${head[0] + eyeDX + r * 0.28 * f},${head[1] + r * 0.28}`} fill="none" stroke={C.ink} strokeWidth={Math.max(4, r * 0.07)} strokeLinecap="round" />
      : look.mouth ? (
        look.mouth === "open" ? (
          <ellipse cx={head[0] + eyeDX} cy={head[1] + r * 0.42} rx={r * 0.12} ry={r * 0.14} fill={C.ink} />
        ) : (
          <path
            d={`M${head[0] + eyeDX - r * 0.16},${head[1] + r * 0.4} Q${head[0] + eyeDX},${head[1] + r * (0.4 + (look.mouth === "smile" ? 0.16 : look.mouth === "frown" ? -0.14 : 0))} ${head[0] + eyeDX + r * 0.16},${head[1] + r * 0.4}`}
            stroke={C.ink} strokeWidth={Math.max(3, r * 0.06)} fill="none" strokeLinecap="round"
          />
        )
      ) : null}
      {look.brows != null
        ? [-1, 1].map((s) => {
            const bx = head[0] + eyeDX + s * r * 0.24;
            const lift = look.browLift ?? 0;
            // Lifted brows sit high on the forehead with a skin coloured edge, so the lie is easy to see over dark hair.
            const by = head[1] - r * (0.24 + 0.3 * lift + (look.wideEyes ? 0.18 : 0));
            const d = `M${bx - r * 0.14},${by + r * 0.05} Q${bx},${by - r * 0.13} ${bx + r * 0.14},${by + r * 0.05}`;
            if (lift > 0) return (
              <g key={`b${s}`} fill="none" strokeLinecap="round">{s < 0 ? <ellipse cx={head[0] + eyeDX} cy={by} rx={r * 0.56} ry={r * 0.24} fill={look.skin ?? C.skin} /> : null}<path d={d} stroke={C.ink} strokeWidth={r * 0.1} /></g>
            );
            const k = -look.brows! * r * 0.07; // angry (-1): inner ends down; worried (1): inner ends up
            const w = r * 0.11;
            return <line key={`b${s}`} x1={bx - s * w} y1={by + k} x2={bx + s * w} y2={by - k} stroke={C.ink} strokeWidth={Math.max(3, r * 0.06)} strokeLinecap="round" />;
          })
        : null}
      </g>}
      {look.headlamp ? (
        <g>
          <path d={`M${head[0] - r * 0.99},${head[1] - r * 0.42} Q${head[0]},${head[1] - r * 0.62} ${head[0] + r * 0.99},${head[1] - r * 0.3}`} stroke="#1d1d1d" strokeWidth={15} fill="none" />
          <rect x={lampP[0] - 16} y={lampP[1] - 14} width={30} height={26} rx={6} fill="#2a2a2a" stroke={C.ink} strokeWidth={3} />
          <circle cx={lampP[0] + 6 * f} cy={lampP[1] - 1} r={10} fill="#fffbe8" />
          <circle cx={lampP[0] + 6 * f} cy={lampP[1] - 1} r={30} fill="url(#lampGlow)" />
        </g>
      ) : null}
      {holdF ? <g transform={`translate(${aF[2][0]},${aF[2][1]})`}>{holdF}</g> : null}
      {look.torn ? (
        <g fill="#8fce5a" stroke={C.ink} strokeWidth={4} strokeLinejoin="round">
          <path d={`M${shoulder[0] - 34},${shoulder[1] + 2} q34,-20 66,0 q4,34 -8,34 q-10,0 -10,-16 q-4,40 -16,40 q-12,0 -10,-40 q-8,22 -16,20 q-10,-2 -6,-38Z`} />
          <circle cx={shoulder[0] + 16 * f} cy={shoulder[1] + 86} r={9} />
        </g>
      ) : null}
      {noodle !== undefined ? noodleArm(f, "aF") : limb(aF, look.torn || look.bare ? look.skin ?? C.skin : armColor, "aF", look.band)}
      {look.gloves && noodle === undefined ? <Glove p={aF[2]} color={look.gloves} w={lw} /> : null}
    </g>
  );
};

/** Gradient defs the rig needs; render once inside every <svg> that holds Sticks. */
export const StickDefs: React.FC = () => (
  <defs>
    <radialGradient id="lampGlow">
      <stop offset="0" stopColor="#fffbe8" stopOpacity={0.9} />
      <stop offset="1" stopColor="#fffbe8" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="lampCone" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#fffbe8" stopOpacity={0.55} />
      <stop offset="1" stopColor="#fffbe8" stopOpacity={0} />
    </linearGradient>
  </defs>
);

/**
 * Planted-foot gait: feet stay fixed on the ground while the body passes over them,
 * then swing to the next plant. Works on slopes/stairs via `ground(x)`.
 * Returns pinned hip + foot targets for <Stick hip reach>.
 */
export const gait = (
  x0: number, dir: 1 | -1, dist: number, ground: (x: number) => number,
  { stride = 150, lift = 26, scale = 1, hipH = 236 }: { stride?: number; lift?: number; scale?: number; hipH?: number } = {},
) => {
  const S = stride * 2 * scale;
  const foot = (d: number): [number, number] => {
    const k = Math.floor(d);
    const c = d - k;
    const swing = c < 0.5 ? 0 : (c - 0.5) * 2;
    const ease = swing * swing * (3 - 2 * swing);
    const pos = (k + 0.25 + ease) * S;
    const fx = x0 + dir * pos;
    return [fx, ground(fx) - Math.sin(Math.PI * swing) * lift * scale];
  };
  const d = dist / S;
  const a = foot(d);
  const b = foot(d + 0.5);
  const hx = x0 + dir * dist;
  const bob = Math.abs(Math.sin(d * Math.PI * 2)) * 8 * scale;
  const hy = Math.min(ground(a[0]), ground(b[0]), ground(hx)) - hipH * scale + bob;
  return { hip: [hx, hy] as [number, number], footF: a, footB: b, phase: d };
};

/** Tunic / shirt drawn over the torso: wider at the hem, follows the torso lean. */
const Outfit: React.FC<{ hip: P; neck: P; color: string; trim?: string; length: number; lw: number }> = ({ hip, neck, color, trim, length, lw }) => {
  const topY = neck[1] + 6;
  const botY = hip[1] + L.thigh * length;
  const at = (y: number) => neck[0] + (hip[0] - neck[0]) * ((y - neck[1]) / (hip[1] - neck[1])); // centre x at height y
  const wTop = lw * 1.6 + 26;
  const wBot = lw * 2.2 + 44;
  const pts: P[] = [[at(topY) - wTop, topY], [at(topY) + wTop, topY], [at(botY) + wBot, botY], [at(botY) - wBot, botY]];
  const trimH = (botY - topY) * 0.14;
  const tl: P = [pts[3][0] + (pts[0][0] - pts[3][0]) * (trimH / (botY - topY)), botY - trimH];
  const tr: P = [pts[2][0] + (pts[1][0] - pts[2][0]) * (trimH / (botY - topY)), botY - trimH];
  return (
    <g>
      <path d={`M${pts.map((p) => p.join(",")).join("L")}Z`} fill={color} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
      {trim ? <path d={`M${tl.join(",")}L${tr.join(",")}L${pts[2].join(",")}L${pts[3].join(",")}Z`} fill={trim} stroke={C.ink} strokeWidth={INK * 0.6} strokeLinejoin="round" /> : null}
    </g>
  );
};

const Glove: React.FC<{ p: P; color: string; w: number }> = ({ p, color, w }) => <circle cx={p[0]} cy={p[1]} r={w * 0.95} fill={color} stroke={C.ink} strokeWidth={INK * 0.9} />;

/** Long cape hanging from the shoulders, behind the body. */
const Cape: React.FC<{ neck: P; f: number; sway: number; cape: { color: string; lining: string } }> = ({ neck, f, sway, cape }) => {
  const y = neck[1] + 4;
  const back = -f * (60 + Math.abs(sway));
  return (
    <g>
      <path d={`M${neck[0] - 62},${y} L${neck[0] + 62},${y} Q${neck[0] + 96 + (f < 0 ? 60 : 0)},${y + 230} ${70 + (f < 0 ? -back : 0)},${y + 400} L${30},${y + 384} L${0},${y + 408} L${-34},${y + 386} L${-70 + (f > 0 ? back : 0)},${y + 400} Q${neck[0] - 96 - (f > 0 ? 60 : 0)},${y + 230} ${neck[0] - 62},${y}Z`} fill={cape.color} stroke={C.ink} strokeWidth={INK} strokeLinejoin="round" />
      <path d={`M${neck[0] - 44},${y + 40} L${neck[0] + 44},${y + 40} L${56},${y + 380} L${30},${y + 370} L0,${y + 392} L${-34},${y + 372} L-56,${y + 380}Z`} fill={cape.lining} />
    </g>
  );
};

/** Breastplate with big shoulder plates and a trim line. */
const Armor: React.FC<{ neck: P; hip: P; plate: string; trim: string; back?: boolean }> = ({ neck, plate, trim, back }) => {
  const x = neck[0];
  const y = neck[1];
  return (
    <g strokeLinejoin="round" stroke={C.ink} strokeWidth={INK}>
      <path d={`M${x - 52},${y + 8} L${x + 52},${y + 8} L${x * 0.5 + 56},${y + 96} L${x * 0.4},${y + 134} L${x * 0.5 - 56},${y + 96}Z`} fill={plate} />
      {back ? null : <path d={`M${x - 26},${y + 12} L${x * 0.7},${y + 62} L${x + 26},${y + 12}`} fill="none" stroke={trim} strokeWidth={9} />}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M${x + k * 28},${y + 6} Q${x + k * 62},${y - 34} ${x + k * 100},${y + 18} Q${x + k * 104},${y + 48} ${x + k * 86},${y + 54} Q${x + k * 60},${y + 26} ${x + k * 28},${y + 32}Z`} fill={plate} />
          <path d={`M${x + k * 94},${y + 44} Q${x + k * 66},${y + 16} ${x + k * 34},${y + 22}`} fill="none" stroke={trim} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** Collar, zip, pocket patch and reflective stripes of the cleanup crew coverall. */
const CoverallTrim: React.FC<{ neck: P; hip: P; color: string; f: number; back?: boolean }> = ({ neck, color, f, back }) => {
  const x = neck[0];
  const y = neck[1];
  return (
    <g strokeLinecap="round">
      <path d={`M${x * 0.55 - 50},${y + 104} L${x * 0.55 + 50},${y + 104}`} stroke={color} strokeWidth={16} strokeLinecap="butt" />
      {back ? <text x={x} y={y + 82} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={34} fill={color}>STAFF</text> : (
        <g>
          <path d={`M${x - 26},${y + 8} L${x + 4 * f},${y + 40} L${x + 26},${y + 8}`} fill="none" stroke={C.ink} strokeWidth={5} />
          <path d={`M${x + 4 * f},${y + 40} L${8 * f},${-10}`} stroke={C.ink} strokeWidth={4} />
          <rect x={x - 40 * f - 12} y={y + 48} width={26} height={24} rx={3} fill={color} stroke={C.ink} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};
