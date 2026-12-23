import type { Look } from "../kit/Stick";
import { C } from "../kit/style";

/**
 * Series cast. Each character = a Look (see the Look type in src/kit/Stick.tsx).
 * Everything here is a PLACEHOLDER until the character designs are final.
 * Slow unlock rule: v1 looks carry no class gear. Add gear as new Look fields when it unlocks in the story.
 */

/** Shared cartoon proportions: big head, thin skin-coloured limbs, outfit over the torso. */
const TOON = { limbs: C.skin, legs: C.skin, limbW: 13, headScale: 1.6, outfitLength: 0.4 } as const;

/** Milo: cleanup crew coverall, soft work cap with an F badge, coral rubber gloves, big boots. */
export const MILO: Look = {
  ...TOON, body: "#4c6f8f", limbs: "#4c6f8f", legs: "#4c6f8f", limbW: 22, legW: 32, outfit: "#4c6f8f", outfitLength: 0.12,
  coverall: "#e9e4d2", workCap: "#35516b", gloves: "#f0786a", boots: "#3a3f47", shortHair: "#6b3f22", mouth: "flat", brows: 0,
};

export const MOM: Look = { ...TOON, body: C.skin, outfit: "#6f8a6a", outfitTrim: "#55704f", bun: true, hair: "#4a3326", mouth: "smile", brows: 0, outfitLength: 0.6 };
export const THEO: Look = { ...TOON, body: C.skin, outfit: "#c2683a", outfitTrim: "#9a4f2a", shortHair: "#3b2a1f", mouth: "smile", headScale: 1.7 };
/** Kane: tall, caped, plated in black and gold (gold = Crown), swept hair with a silver streak, goatee. */
export const KANE: Look = {
  ...TOON, body: "#2a2533", limbs: "#2a2533", legs: "#2a2533", limbW: 20, legW: 26, headScale: 1.35, outfit: "#332c40", outfitTrim: "#d3a43a", outfitLength: 0.45,
  cape: { color: "#7c1f33", lining: "#4d1322" }, armor: { plate: "#4b4560", trim: "#e2b84a" }, gloves: "#4b4560", boots: "#4b4560",
  sweptHair: { color: "#1b1824", streak: "#c9ccd6" }, goatee: "#1b1824", mouth: "smirk", brows: -1,
};

/** C rank fighter (comedy rival): topknot, huge moustache, steel shoulders. His trousers need the belt. */
export const FIGHTER: Look = {
  ...TOON, body: C.skin, limbs: C.skin, legs: "#6a4a2f", limbW: 24, legW: 34, headScale: 1.45, outfit: "#a23b32", outfitTrim: "#7c2a25", outfitLength: 0.05,
  armor: { plate: "#b9c0c9", trim: "#7f8893" }, boots: "#4a3322", topknot: "#d9772b", moustache: "#d9772b", mouth: "frown", brows: -1,
};

/** Keeper: faceless back end guardian. Grey hood, blank eyes, long coverall. */
export const KEEPER: Look = { ...TOON, body: "#8a929c", skin: "#8a929c", outfit: "#4b5563", outfitTrim: "#2f3640", hood: "#3a414c", blankEyes: true, mouth: "flat", outfitLength: 0.85, headScale: 1.4 };

/** Background villagers: muted outfits, varied faces. */
export const VILLAGERS: Look[] = [
  { ...TOON, body: C.skin, outfit: "#7d6b52", outfitTrim: "#5f513e", shortHair: "#b8492f", mouth: "smile" },
  { ...TOON, body: C.skin, outfit: "#6b7d5a", outfitTrim: "#4f5e42", hood: "#4f5e42", shortHair: "#a8743c", mouth: "flat", brows: 1 },
  { ...TOON, body: C.skin, outfit: "#8a5d5d", outfitTrim: "#6b4545", mouth: "frown", bun: true },
  { ...TOON, body: C.skin, outfit: "#5d6b8a", outfitTrim: "#45506b", shortHair: "#d9b566", mouth: "smile", brows: 0 },
  { ...TOON, body: C.skin, outfit: "#7a6a86", outfitTrim: "#5c4f66", sweptHair: { color: "#7a3f2c", streak: "#7a3f2c" }, mouth: "open" },
];

/** The four students who went into the cave with Kane in Episode 1. The girl is the one who tried to help. */
const STEEL = { plate: "#c3cdd8", trim: "#7fb0d8" };
export const STUDENTS: Record<string, Look> = {
  student_girl: { ...TOON, body: C.skin, legs: "#4a4f66", legW: 24, outfit: "#7a5fa8", outfitTrim: "#5a4480", bun: true, hair: "#a8482c", armor: { plate: "#d3dae2", trim: "#b79be0" }, boots: "#59627a", mouth: "flat", brows: 1 },
  student_boy: { ...TOON, body: C.skin, legs: "#4a4f66", legW: 24, outfit: "#3f8f7a", outfitTrim: "#2f6b5c", sweptHair: { color: "#7a3f2c", streak: "#95553c" }, armor: STEEL, boots: "#59627a", mouth: "open" },
  student_tall: { ...TOON, body: C.skin, legs: "#4a4f66", legW: 24, outfit: "#c2873a", outfitTrim: "#94642a", shortHair: "#d9b566", armor: STEEL, boots: "#59627a", mouth: "flat", headScale: 1.45 },
  student_small: { ...TOON, body: "#8f5f42", skin: "#b07a56", limbs: "#b07a56", legs: "#4a4f66", legW: 24, outfit: "#4f6fb8", outfitTrim: "#3a528a", shortHair: "#241d1a", armor: STEEL, boots: "#59627a", mouth: "flat" },
};

/** Older janitors who know better. */
const SUIT = { ...TOON, body: "#4c6f8f", limbs: "#4c6f8f", legs: "#4c6f8f", limbW: 22, legW: 32, outfit: "#4c6f8f", outfitLength: 0.12, coverall: "#e9e4d2", workCap: "#35516b", boots: "#3a3f47" } as const;
export const JANITORS: Record<string, Look> = {
  janitor1: { ...SUIT, moustache: "#a9a49a", mouth: "flat", brows: 1 },
  janitor2: { ...SUIT, glasses: true, skin: "#b07a56", mouth: "frown", brows: 1 },
  janitor3: { ...SUIT, bun: true, hair: "#8d8a86", mouth: "flat", brows: 1 },
};

/** Animals are drawn by their own rigs, not Looks (see src/episode/Episode.tsx). */
export const ANIMALS = ["nibs", "thrum", "dustrat"] as const;

/** Lookup used by scene scripts ("who": "milo"). Unknown ids fall back to a villager look. */
export const CAST: Record<string, Look> = {
  milo: MILO,
  mom: MOM,
  theo: THEO,
  kane: KANE,
  fighter: FIGHTER,
  keeper: KEEPER,
  ...STUDENTS,
  ...JANITORS,
  villager1: VILLAGERS[0],
  villager2: VILLAGERS[1],
  villager3: VILLAGERS[2],
  villager4: VILLAGERS[3],
  villager5: VILLAGERS[4],
};

/** Default size per character (Theo is younger, so smaller). */
export const SIZE: Record<string, number> = { milo: 0.95, theo: 0.82, kane: 1.18, fighter: 1.08, nibs: 1, keeper: 1.15, thrum: 1.5, dustrat: 0.9, student_girl: 0.9, student_boy: 0.94, student_tall: 1.04, student_small: 0.84 };

export const lookFor = (who: string): Look => {
  if (CAST[who]) return CAST[who];
  let h = 0;
  for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return VILLAGERS[h % VILLAGERS.length];
};
