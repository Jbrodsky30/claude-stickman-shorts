import { SIZE } from "../cast/cast";
import { hipHeight, lerpPose, type Pose, STAND, walk, walkCycle } from "../kit/Stick";
import { FPS } from "./layout";
import type { CharacterCue, Framing, Mood, Shot } from "./types";
import { EAT_FRAMES, type PropName } from "../kit/Props";

/** Height of a standing person in rig units, and where the head centre sits (share of that height). */
export const PERSON = 680;
export const HEAD_AT = 0.84;

export interface Stage {
  W: number; H: number; tall: boolean; u: number;
  framing: Framing;
  s: number; // character scale
  floor: number; // y of the feet
  setZoom: number; setGround: number; // how the background is drawn
  capTop: number; capHeight: number; capSide: number; // caption box, px
}

/**
 * Framing. All positions in a script are positions in the finished frame, whatever the framing.
 * Wide video: captions live in the bottom 14 percent, feet stay above it.
 * Tall video: nothing important under y = 1440 of 1920 (app buttons and text), captions sit just above that.
 */
export const stageFor = (shot: Pick<Shot, "framing" | "characters" | "features" | "focus">, W: number, H: number): Stage => {
  const tall = H > W;
  const u = Math.min(W, H) / 1080;
  const framing = shot.framing ?? "medium";
  const crowd = (shot.characters ?? []).length;
  const heights: Record<Framing, number> = tall
    ? { wide: 0.25, medium: crowd > 2 ? 0.33 : 0.385, close: 0.86, over: 0.34 }
    : { wide: 0.38, medium: crowd > 4 ? 0.5 : 0.58, close: 1.22, over: 0.54 };
  const grip = (shot.characters ?? []).some((c) => c.action === "grip"); // smaller and higher, so the hole under them shows
  const onStage = (shot.characters ?? []).some((c) => (c.up ?? 0) >= 0.2); // room over the heads of people standing on a stage
  if ((grip || onStage) && !tall) heights.medium = 0.5;
  const zooms: Record<Framing, number> = { wide: 1.08, medium: 1.45, close: 2.3, over: 1.6 };
  const subject = (shot.characters ?? []).find((c) => c.who === shot.focus) ?? shot.characters?.[0];
  const longFace = framing === "close" && tall && subject?.who === "nibs" ? 0.72 : 1; // a goat is wider than tall
  const charH = heights[framing] * H * longFace;
  // Close ups put the subject's face at the same height, whether it is a person, a goat or a monster.
  const headAt = subject?.who === "nibs" ? 264 : subject?.who === "thrum" ? 470 : subject?.who === "dustrat" ? 60 : HEAD_AT * PERSON;
  const faceUp = headAt * (charH / PERSON) * (subject ? (subject.scale ?? 1) * (SIZE[subject.who] ?? 1) : 1);
  const hasPit = framing !== "close" && (shot.features ?? []).some((f) => f.type === "pit"); // lift the floor so the fall is seen over the captions
  const floor = framing === "close" ? (tall ? 0.4 : 0.44) * H + faceUp : (tall ? 0.63 : grip ? 0.68 : hasPit ? 0.75 : 0.825) * H;
  return {
    W, H, tall, u, framing, s: charH / PERSON, floor,
    setZoom: zooms[framing], setGround: H * (tall ? 0.6 : 0.78),
    capTop: tall ? 0.647 * H : 0.862 * H, capHeight: tall ? 0.103 * H : 0.1 * H, capSide: tall ? 130 * u : 120 * u,
  };
};

export interface CharState {
  x: number; // px, feet centre
  lift: number; // px over the floor
  hipH: number; // rig units, hip over the feet
  rot: number;
  pose: Pose;
  facing: 1 | -1;
  walking: boolean;
  mood: Mood;
  hold?: PropName;
  hold2?: PropName;
  belt: boolean;
  dizzy: number; // seconds since a hard landing, 0 = not dizzy
  impact: number; // frames since a hit or landing, -1 = none
  action: string;
  mouthOpen: number;
  helmets: number;
  hidden: boolean;
}

export interface EatEvent { eater: number; kind: PropName; at: number; from: { type: "held"; who: number } | { type: "placed"; index: number } | null }

/** Finds every "eat" beat and where its food comes from: a prop someone holds or wears, else one lying in the shot. */
export const eatEvents = (shot: Pick<Shot, "characters" | "props">): EatEvent[] => {
  const cs = shot.characters ?? [];
  const out: EatEvent[] = [];
  cs.forEach((c, eater) => {
    [{ ...c, at: 0 }, ...(c.then ?? [])].forEach((b) => {
      if (b.action !== "eat" || !b.target) return;
      const kind = b.target;
      const who = cs.findIndex((o, i) => i !== eater && (o.hold === kind || o.hold2 === kind || (kind === "belt" && o.belt) || (o.then ?? []).some((t) => t.hold === kind || t.hold2 === kind)));
      const index = (shot.props ?? []).findIndex((p) => p.kind === kind);
      out.push({ eater, kind, at: Math.round(Number(b.at) * FPS), from: who >= 0 ? { type: "held", who } : index >= 0 ? { type: "placed", index } : null });
    });
  });
  return out;
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => t * t * (3 - 2 * t);

const idle = (f: number, i: number): Pose => ({ ...STAND, armF: [0.36 + 0.05 * Math.sin(f / 18 + i), 0.2], armB: [-0.36, 0.2], headTilt: 0.05 * Math.sin(f / 25 + i * 2) });
const FLAIL = (f: number): Pose => ({ armF: [2.3 + 0.5 * Math.sin(f / 2), 0.4], armB: [-2.2 - 0.5 * Math.cos(f / 2.3), -0.4], legF: [0.7 + 0.3 * Math.sin(f / 2.6), 0.6], legB: [-0.4 + 0.3 * Math.cos(f / 2.2), 0.5], lean: 0, headTilt: 0.15 });
const LYING: Pose = { armF: [2.0, 0.3], armB: [0.25, 0.1], legF: [0.5, 0.95], legB: [0.02, 0.05], lean: 0.04, headTilt: 0.22 };
const LIE = 82; // hip height when flat on the floor

/** The whole life of one character in a shot, worked out at one frame. */
export const charAt = (c: CharacterCue, i: number, frame: number, st: Stage, pit?: { x: number; w: number }, eats: EatEvent[] = []): CharState => {
  const { W, u } = st;
  const s = st.s * (c.scale ?? 1) * (SIZE[c.who] ?? 1);
  const speedUp = Math.max(1, st.s / (0.38 * u));
  const beats = [{ ...c, at: 0 as number }, ...(c.then ?? []).map((b) => ({ ...b, at: Math.round(Number(b.at) * FPS) }))].sort((a, b) => a.at - b.at);

  let x = (c.x ?? c.from ?? (c.action === "walk" || c.action === "run" ? 0 : 0.5)) * W;
  let mood: Mood = c.mood ?? "neutral";
  let hold = c.hold;
  let hold2 = c.hold2;
  let facing: 1 | -1 | undefined = c.facing;
  let helmets = c.helmets ?? 0;
  let prev: CharState | null = null;
  let out: CharState | null = null;

  for (let k = 0; k < beats.length && beats[k].at <= frame; k++) {
    const b = beats[k];
    const end = beats[k + 1]?.at ?? Infinity;
    const t = Math.min(frame, end) - b.at;
    mood = b.mood ?? mood;
    hold = b.hold ?? hold;
    hold2 = b.hold2 ?? hold2;
    facing = b.facing ?? facing;
    helmets = b.helmets ?? helmets;
    const action = b.action ?? "idle";
    const f0: 1 | -1 = facing ?? (x < W / 2 ? 1 : -1);
    const r: CharState = {
      x, lift: 0, hipH: 0, rot: 0, pose: idle(frame, i), facing: f0, walking: false, mood, belt: !!c.belt, dizzy: 0, impact: -1, action, mouthOpen: 0, helmets, hidden: false,
      hold: hold === "none" ? undefined : hold, hold2: hold2 === "none" ? undefined : hold2,
    };
    let hip: number | null = null;
    const base = idle(frame, i);

    if (action === "walk" || action === "run") {
      const x0 = k === 0 && c.from !== undefined ? c.from * W : k === 0 && c.x === undefined ? 0 : x;
      const x1 = (b.to ?? (k === 0 ? c.x : undefined) ?? 0.5) * W;
      const dir: 1 | -1 = x1 >= x0 ? 1 : -1;
      const total = Math.abs(x1 - x0);
      const amp = action === "run" ? 1.9 : 0.85;
      const dist = Math.min(total, (t / FPS) * 320 * u * speedUp * (action === "run" ? 2.5 : 1));
      const fade = Math.sqrt(clamp((total - dist) / (70 * u)));
      r.x = x0 + dir * dist;
      r.walking = dist < total;
      r.facing = r.walking ? (b.facing ?? dir) : (facing ?? dir);
      if (r.walking) {
        r.pose = walk(dist / walkCycle(amp, s), amp * fade);
        if (action === "run") r.pose = { ...r.pose, lean: 0.24 * fade, armF: [r.pose.armF[0] * 1.5, 1.2], armB: [r.pose.armB[0] * 1.5, 1.2] };
      }
    } else if (action === "wave") r.pose = { ...STAND, armF: [2.1, 0.55 + 0.35 * Math.sin(frame / 4)], headTilt: -0.08 };
    else if (action === "raise") r.pose = lerpPose(base, { ...STAND, armF: [2.55, 0.2], armB: [-0.5, 0.3], headTilt: -0.12 }, ease(clamp(t / 10)));
    else if (action === "point") r.pose = lerpPose(base, { ...base, armF: [1.55, 0.05], lean: 0.05 }, ease(clamp(t / 6)));
    else if (action === "talk") r.pose = { ...base, armF: [0.75 + 0.28 * Math.sin(frame / 7), 0.95 + 0.25 * Math.sin(frame / 5)] };
    else if (action === "push") {
      const p = clamp(t / 5);
      r.pose = lerpPose({ ...base, armF: [0.9, 1.6], armB: [0.7, 1.6], lean: -0.1 }, { ...STAND, armF: [1.5, 0.05], armB: [1.36, 0.05], lean: 0.26, legF: [0.42, 0.35], legB: [-0.45, 0] }, ease(p));
    } else if (action === "swing") {
      const p = (t % 30) / 30;
      const a = p < 0.35 ? 0.6 + (p / 0.35) * 1.9 : p < 0.6 ? 2.5 - ((p - 0.35) / 0.25) * 2.1 : 0.4 + ((p - 0.6) / 0.4) * 0.2;
      r.pose = { ...STAND, armF: [a, 0.15], armB: [a - 0.5, 0.4], lean: p > 0.35 && p < 0.75 ? 0.2 : -0.04, legF: [0.3, 0.2], legB: [-0.3, 0] };
    } else if (action === "kneel") r.pose = { ...base, legF: [1.4, 1.42], legB: [0.02, 1.45], lean: 0.12, armF: [0.55, 0.5], headTilt: 0.12 };
    else if (action === "panic") r.pose = { ...base, armF: [1.9 + 0.06 * Math.sin(frame / 1.7), 0.95], armB: [-1.9 - 0.06 * Math.cos(frame / 1.9), -0.95], headTilt: 0.13 * Math.sin(frame / 3.2), lean: 0.05 * Math.sin(frame / 5) };
    else if (action === "sit") { r.pose = { ...base, legF: [1.42, 0.05], legB: [1.25, -0.1], lean: -0.12, armB: [-0.6, 0.1], armF: [0.7, 0.5] }; hip = 34; }
    else if (action === "hit") {
      const p = clamp(t / 7);
      r.impact = t;
      r.x = x - f0 * 0.05 * W * ease(p);
      r.pose = lerpPose({ ...base, armF: [1.6, 0.6], armB: [1.2, 0.6], lean: -0.42, headTilt: -0.3, legF: [0.5, 0.2] }, base, ease(clamp((t - 9) / 10)));
    } else if (action === "slip") {
      const T = 15;
      const p = clamp(t / T);
      r.rot = -92 * f0 * ease(p);
      hip = 254 + (LIE - 254) * p * p + 190 * Math.sin(Math.PI * p);
      r.x = x + f0 * 200 * s * p + (t > T ? f0 * 50 * s * clamp((t - T) / 12) : 0);
      r.pose = lerpPose({ ...FLAIL(frame), legF: [1.1, 0.2], legB: [0.6, 0.3] }, LYING, clamp((t - T) / 5));
      if (t > T) { r.dizzy = (t - T) / FPS; r.impact = t - T; r.lift = Math.abs(Math.sin(((t - T) / 9) * Math.PI)) * 34 * s * Math.exp(-(t - T) / 5); }
    } else if (action === "faint") {
      hip = LIE;
      r.rot = -92 * f0;
      r.pose = LYING;
      r.dizzy = Math.max(0.01, t / FPS);
    } else if (action === "land") {
      const T = 14;
      const p = clamp(t / T);
      const H0 = st.floor + 500 * s;
      r.lift = H0 * (1 - p * p);
      r.rot = (-92 + (1 - p) * 150) * f0;
      hip = LIE;
      r.pose = t < T ? FLAIL(frame) : LYING;
      if (t > T) { r.dizzy = (t - T) / FPS; r.impact = t - T; r.lift = Math.abs(Math.sin(((t - T) / 9) * Math.PI)) * 44 * s * Math.exp(-(t - T) / 5); }
    } else if (action === "tumble") {
      // Mid air the whole shot: the frame falls with him, so he turns and drifts instead of dropping out of view.
      r.pose = FLAIL(frame);
      r.rot = f0 * (-30 + 20 * Math.sin(t / 10));
      r.x = x + Math.sin(t / 11) * 26 * s;
      r.lift = 0.075 * st.H + Math.sin(t / 8) * 34 * s;
    } else if (action === "fall") {
      if (pit) {
        const T = 13;
        const p = clamp(t / T);
        const tx = pit.x;
        r.x = x + (tx - x) * p;
        r.lift = Math.sin(Math.PI * p) * 160 * s;
        r.rot = -f0 * 40 * p;
        if (t > T) {
          const q = t - T;
          r.lift = -(10 * q + 1.7 * q * q) * s;
          r.rot = -f0 * Math.max(6, 40 - q * 6); // feet first, so he fits through the hole
          r.hidden = -r.lift > st.H;
        }
        r.pose = FLAIL(frame);
      } else {
        const p = clamp(t / 14);
        r.rot = -92 * f0 * p * p;
        hip = 254 + (LIE - 254) * p * p;
        r.pose = lerpPose(base, LYING, p);
        if (t > 14) r.impact = t - 14;
      }
    } else if (action === "climb") {
      const T = 34;
      const p = clamp(t / T);
      const px = pit ? pit.x : x;
      const heave = p < 0.5 ? ease(p * 2) * 0.55 : 0.55 + ease(p * 2 - 1) * 0.45;
      const q = ease(clamp((t - T) / 12));
      const x1 = b.to !== undefined ? b.to * W : px;
      r.x = px + (x1 - px) * q;
      r.lift = -(1 - heave) * 760 * s + Math.sin(Math.PI * q) * 60 * s;
      r.pose = lerpPose({ ...STAND, armF: [2.9, -0.2], armB: [2.6, -0.1], legF: [0.8, 1.1], legB: [-0.1, 0.3], lean: 0.1 }, base, ease(clamp((t - T + 6) / 14)));
    } else if (action === "rise") {
      r.lift = -(1 - ease(clamp(t / 30))) * 900 * s;
      r.mouthOpen = t > 24 ? 1 : 0.2;
    } else if (action === "lurk") {
      // only the top of the head shows over the edge, slowly breathing
      r.lift = -(900 - 570 * ease(clamp(t / 45)) + 22 * Math.sin(t / 14)) * s;
      r.mouthOpen = 0.25 + 0.2 * Math.sin(t / 14);
    } else if (action === "limp") {
      const w = Math.sin(t / 3.2) * 0.5 * Math.exp(-t / 26);
      r.pose = { ...base, armF: [0.12 + w + 0.05 * Math.sin(frame / 9), 0.05 - w * 0.6], armB: [-0.1 + w * 0.8, -0.04 - w * 0.5], lean: 0.12, headTilt: 0.16 };
    } else if (action === "jump") {
      const p = clamp(t / 16);
      const x1 = (b.to ?? x / W) * W;
      r.x = x + (x1 - x) * p;
      r.lift = Math.sin(Math.PI * p) * 210 * s;
      r.pose = p < 1 ? { ...FLAIL(frame), lean: 0.2 } : base;
    } else if (action === "flinch") {
      r.pose = { ...base, lean: -0.05, headTilt: 0.2, armF: [0.2, 0.1], armB: [-0.2, -0.05] };
    } else if (action === "grip") {
      // holds someone up by the collar; the other one uses "grabbed" (Episode.tsx hangs them on this hand)
      r.pose = { ...base, armF: [1.6, 0.02], armB: [-0.3, 0.3], lean: 0.05 };
    } else if (action === "march") {
      // walks on the spot while the background moves
      r.walking = true;
      r.pose = { ...walk(t / 34, 0.75), headTilt: 0.03 * Math.sin(frame / 10) };
    } else if (action === "shoulder") r.pose = lerpPose(base, { ...base, armF: [1.05, 0.12], lean: 0.05 }, ease(clamp(t / 8)));
    else if (action === "hide_face") {
      r.pose = { ...base, armF: [1.95, 1.6], armB: [1.75, 1.85], headTilt: 0.16 + 0.05 * Math.sin(frame / 2.2) };
      r.x = x + Math.sin(frame / 1.8) * 5 * s;
    } else if (action === "ride") { r.pose = { ...base, legF: [1.3, 0.75], legB: [1.1, 0.6], lean: -0.1 + 0.02 * Math.sin(frame * 1.9), armF: [0.6, 0.7], armB: [-0.5, -0.2] }; hip = 40; }
    else if (action === "slide") {
      // both feet go, then he slides to `to` flat on his back, spinning
      const T = 11, p = clamp(t / T), x1 = (b.to ?? 0.9) * W, dir = x1 >= x ? 1 : -1;
      const g = clamp((t - T * 0.6) / 40), go = 1 - (1 - g) * (1 - g);
      r.x = x + (x1 - x) * go;
      r.facing = t > T && Math.floor((t - T) / 7) % 2 && g < 1 ? ((-f0) as 1 | -1) : f0;
      r.rot = -90 * r.facing * ease(p);
      void dir;
      hip = 254 + (LIE - 254) * p * p + 230 * Math.sin(Math.PI * p);
      r.pose = { ...FLAIL(frame), legF: [1.2 + 0.2 * Math.sin(frame / 2), 0.3], legB: [0.5, 0.4 + 0.2 * Math.cos(frame / 2)] };
    } else if (action === "dive") {
      // thrown forward off something, lands flat on his front at `to`
      const T = 17, p = clamp(t / T), x1 = (b.to ?? 0.7) * W;
      r.x = x + (x1 - x) * (p + 0.12 * clamp((t - T) / 14));
      r.rot = 88 * f0 * ease(clamp(p * 1.3));
      hip = 120 + (LIE - 120) * p + 330 * Math.sin(Math.PI * p);
      r.pose = { armF: [2.7, 0.1], armB: [2.5, 0.2], legF: [-0.1 + 0.2 * Math.sin(frame / 2) * (1 - p), 0.2], legB: [-0.4, 0.3], lean: 0, headTilt: -0.35 };
      if (t > T) r.impact = t - T;
    } else if (action === "hang") {
      // hangs by both hands from something lying across the pit: hands at floor height, body in the hole
      const drop = Math.abs(Math.sin(Math.min(t, 24) / 3.4)) * 30 * Math.exp(-t / 7);
      r.pose = { ...STAND, armF: [2.86, 0.14], armB: [-2.86, -0.14], legF: [0.16 + 0.22 * Math.sin(t / 8), 0.25], legB: [-0.12 + 0.2 * Math.sin(t / 8 + 1), 0.15], headTilt: 0.06 * Math.sin(t / 13) };
      r.lift = -(254 + 176 + 190 + drop) * s;
      hip = 254;
      r.x = x + Math.sin(t / 16) * 8 * s;
    } else if (action === "reach") {
      r.pose = { ...base, legF: [1.4, 1.42], legB: [0.02, 1.45], lean: 0.62, armF: [1.0 + 0.04 * Math.sin(t / 5), -0.1], armB: [-0.4, 0.2], headTilt: 0.2 };
    } else if (action === "hidden") {
      r.hidden = true;
    } else if (action === "grabbed") r.lift = (150 + 14 * Math.sin(t / 6)) * s;
    else if (action === "roar") r.mouthOpen = clamp(t / 6);
    else if (action === "eat") r.mouthOpen = t < 8 ? 2 : t < EAT_FRAMES ? 1.2 + 0.8 * Math.sin(t / 1.6) : 0.5 + 0.5 * Math.sin(t / 2.4);

    r.hipH = hip ?? hipHeight(r.pose);
    // Blend out of the previous action so nothing snaps (falling and landing start hard on purpose).
    if (prev && prev.action !== "hidden" && !["fall", "tumble", "land", "climb", "rise", "hit", "slide", "dive", "hang"].includes(action)) {
      const m = ease(clamp(t / (prev.rot ? 14 : 5)));
      if (m < 1) {
        r.pose = lerpPose(prev.pose, r.pose, m);
        r.rot = prev.rot * (1 - m) + r.rot * m;
        r.hipH = prev.hipH * (1 - m) + r.hipH * m;
        r.lift = prev.lift * (1 - m) + r.lift * m;
      }
    }
    x = r.x;
    prev = r;
    out = r;
  }
  const res = out!;
  // Eaten things are gone from the hands the moment Nibs grabs them.
  for (const e of eats) {
    if (e.from?.type !== "held" || e.from.who !== i || frame < e.at) continue;
    if (e.kind === "belt") res.belt = false;
    if (res.hold === e.kind) res.hold = undefined;
    if (res.hold2 === e.kind) res.hold2 = undefined;
  }
  return res;
};
