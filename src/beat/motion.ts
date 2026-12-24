/**
 * Pose to pose motion. A pose is a flat bag of numbers, so any two can be blended.
 * Angles in radians: arms and legs 0 = straight down, + = toward the way he faces, PI = straight up.
 */
export interface Pose {
  aF: number; eF: number; // front arm: shoulder, elbow bend
  aB: number; eB: number;
  lF: number; kF: number; // front leg: hip, knee bend (bends backward)
  lB: number; kB: number;
  lean: number; head: number; // spine lean, head tilt
  hx: number; hy: number; // hip moved from its standing place (rig units, + is right / down)
  sq: number; // 1 normal, above 1 stretched tall and thin, below 1 squashed
  rot: number; // whole body, degrees
}
const base: Pose = { aF: 0.12, eF: 0.12, aB: -0.12, eB: 0.12, lF: 0.1, kF: 0.02, lB: -0.1, kB: 0.02, lean: 0, head: 0, hx: 0, hy: 0, sq: 1, rot: 0 };
export const P = (p: Partial<Pose> = {}): Pose => ({ ...base, ...p });

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  for (const k of Object.keys(a) as (keyof Pose)[]) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
};
export type Ease = "cut" | "hit" | "snap" | "pop" | "ease" | "slow" | "in";
const back = (x: number, s: number) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
/** [seconds, curve]. hit = 2 frames flat; snap = fast with a small overshoot; pop = big overshoot. */
const EASE: Record<Ease, [number, (x: number) => number]> = {
  cut: [0.001, (x) => x],
  hit: [0.07, (x) => x],
  snap: [0.2, (x) => back(x, 1.9)],
  pop: [0.3, (x) => back(x, 3)],
  ease: [0.35, (x) => x * x * (3 - 2 * x)],
  slow: [0.9, (x) => x * x * (3 - 2 * x)],
  in: [0.25, (x) => x * x * x],
};
export const ez = (t: number, at: number, e: Ease = "ease", dur?: number) => {
  const [d, f] = EASE[e];
  const x = clamp((t - at) / (dur ?? d));
  return x <= 0 ? 0 : x >= 1 ? 1 : f(x);
};
type Key<T> = [number, T, Ease?, number?];
/** Poses one after the other. Each key starts moving at its time, from wherever the body is by then. */
export const poses = (t: number, keys: Key<Partial<Pose>>[]): Pose => {
  let cur = P(keys[0][1]);
  let full = cur;
  for (const [at, p, e, d] of keys.slice(1)) {
    if (t <= at) break;
    full = P(p);
    cur = mixPose(cur, full, ez(t, at, e ?? "snap", d));
  }
  return cur;
};
/** One number along keys. */
export const val = (t: number, keys: Key<number>[]): number => {
  let v = keys[0][1];
  for (const [at, x, e, d] of keys.slice(1)) { if (t <= at) break; v = mix(v, x, ez(t, at, e ?? "ease", d)); }
  return v;
};
/** The last item whose time has come (faces, props: things that switch, not blend). */
export const pick = <T,>(t: number, keys: [number, T][]): T => { let v = keys[0][1]; for (const [at, x] of keys) if (t >= at) v = x; return v; };
/** Ringing after a hit: 1 at the hit, fades to 0. */
export const ring = (t: number, at: number, hz = 7, decay = 6) => (t < at ? 0 : Math.cos((t - at) * hz * Math.PI * 2) * Math.exp(-(t - at) * decay));
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (t: number, seed = 0) => { const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f); return mix(rnd(i + seed * 57), rnd(i + 1 + seed * 57), s) * 2 - 1; };

/** Run and walk cycles (phase in cycles). */
export const run = (ph: number, amp = 1): Partial<Pose> => {
  const a = ph * Math.PI * 2, s = Math.sin(a);
  return { lF: 0.95 * s * amp + 0.15, kF: Math.max(0, Math.cos(a)) * 1.5 * amp + 0.15, lB: -0.95 * s * amp + 0.15, kB: Math.max(0, -Math.cos(a)) * 1.5 * amp + 0.15, aF: -1.1 * s * amp, eF: 1.2, aB: 1.1 * s * amp, eB: 1.2, lean: 0.28 * amp, hy: -Math.abs(Math.cos(a)) * 26 * amp, head: -0.1 };
};
export const walk = (ph: number, amp = 1): Partial<Pose> => {
  const a = ph * Math.PI * 2, s = Math.sin(a);
  return { lF: 0.42 * s * amp, kF: Math.max(0, Math.cos(a)) * 0.6 * amp, lB: -0.42 * s * amp, kB: Math.max(0, -Math.cos(a)) * 0.6 * amp, aF: -0.45 * s * amp, eF: 0.25, aB: 0.45 * s * amp, eB: 0.25, lean: 0.05, hy: -Math.abs(Math.cos(a)) * 9 * amp };
};
/** Falling through air: everything flaps, never the same twice. */
export const flail = (t: number, hz = 2.2): Partial<Pose> => {
  const n = (s: number) => noise(t * hz * 2, s);
  return { aF: 2.1 + n(1) * 0.8, eF: 0.4 + n(2) * 0.6, aB: -2.0 + n(3) * 0.8, eB: -0.4 + n(4) * 0.6, lF: 0.75 + n(5) * 0.55, kF: 0.7 + n(6) * 0.6, lB: -0.65 + n(7) * 0.55, kB: 0.6 + n(8) * 0.6, lean: n(9) * 0.18, head: n(10) * 0.18 };
};
