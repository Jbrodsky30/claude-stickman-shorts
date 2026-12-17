import type { Look } from "../kit/Stick";
import { C } from "../kit/style";

/**
 * Series cast. Each character = a Look (see the Look type in src/kit/Stick.tsx).
 * Everything here is a PLACEHOLDER until the character designs are final.
 * Slow unlock rule: v1 looks carry no class gear. Add gear as new Look fields when it unlocks in the story.
 */

/** Shared cartoon proportions: big head, thin skin-coloured limbs, outfit over the torso. */
const TOON = { limbs: C.skin, legs: C.skin, limbW: 13, headScale: 1.6, outfitLength: 0.4 } as const;

export const MILO: Look = { ...TOON, body: C.skin, outfit: "#4f7cac", outfitTrim: "#3b5f86", shortHair: "#3b2a1f", mouth: "flat", brows: 0 };

export const MOM: Look = { ...TOON, body: C.skin, outfit: "#6f8a6a", outfitTrim: "#55704f", bun: true, hair: "#4a3326", mouth: "smile", brows: 0, outfitLength: 0.6 };
export const THEO: Look = { ...TOON, body: C.skin, outfit: "#c2683a", outfitTrim: "#9a4f2a", shortHair: "#3b2a1f", mouth: "smile", headScale: 1.7 };
export const KANE: Look = { ...TOON, body: C.skin, outfit: "#3b3446", outfitTrim: "#8f2f3a", shortHair: "#1c1a22", mouth: "flat", brows: -1 };

/** Keeper: faceless back end guardian. Grey hood, blank eyes, long coverall. */
export const KEEPER: Look = { ...TOON, body: "#8a929c", skin: "#8a929c", outfit: "#4b5563", outfitTrim: "#2f3640", hood: "#3a414c", blankEyes: true, mouth: "flat", outfitLength: 0.85, headScale: 1.4 };

/** Background villagers: muted outfits, varied faces. */
export const VILLAGERS: Look[] = [
  { ...TOON, body: C.skin, outfit: "#7d6b52", outfitTrim: "#5f513e", mouth: "smile" },
  { ...TOON, body: C.skin, outfit: "#6b7d5a", outfitTrim: "#4f5e42", mouth: "flat", brows: 1 },
  { ...TOON, body: C.skin, outfit: "#8a5d5d", outfitTrim: "#6b4545", mouth: "frown", bun: true },
  { ...TOON, body: C.skin, outfit: "#5d6b8a", outfitTrim: "#45506b", mouth: "smile", brows: 0 },
  { ...TOON, body: C.skin, outfit: "#7a6a86", outfitTrim: "#5c4f66", mouth: "open" },
];

/** Animals are drawn by their own rigs, not Looks (see src/episode/Episode.tsx). */
export const ANIMALS = ["nibs"] as const;

/** Lookup used by scene scripts ("who": "milo"). Unknown ids fall back to a villager look. */
export const CAST: Record<string, Look> = {
  milo: MILO,
  mom: MOM,
  theo: THEO,
  kane: KANE,
  keeper: KEEPER,
  villager1: VILLAGERS[0],
  villager2: VILLAGERS[1],
  villager3: VILLAGERS[2],
  villager4: VILLAGERS[3],
  villager5: VILLAGERS[4],
};

/** Default size per character (Theo is younger, so smaller). */
export const SIZE: Record<string, number> = { theo: 0.82, nibs: 1, keeper: 1.15 };

export const lookFor = (who: string): Look => {
  if (CAST[who]) return CAST[who];
  let h = 0;
  for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return VILLAGERS[h % VILLAGERS.length];
};
