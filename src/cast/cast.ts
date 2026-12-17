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

/** Background villagers: muted outfits, varied faces. */
export const VILLAGERS: Look[] = [
  { ...TOON, body: C.skin, outfit: "#7d6b52", outfitTrim: "#5f513e", mouth: "smile" },
  { ...TOON, body: C.skin, outfit: "#6b7d5a", outfitTrim: "#4f5e42", mouth: "flat", brows: 1 },
  { ...TOON, body: C.skin, outfit: "#8a5d5d", outfitTrim: "#6b4545", mouth: "frown", bun: true },
  { ...TOON, body: C.skin, outfit: "#5d6b8a", outfitTrim: "#45506b", mouth: "smile", brows: 0 },
  { ...TOON, body: C.skin, outfit: "#7a6a86", outfitTrim: "#5c4f66", mouth: "open" },
];

/** Lookup used by scene scripts ("who": "milo"). Unknown ids fall back to a villager look. */
export const CAST: Record<string, Look> = {
  milo: MILO,
  villager1: VILLAGERS[0],
  villager2: VILLAGERS[1],
  villager3: VILLAGERS[2],
  villager4: VILLAGERS[3],
  villager5: VILLAGERS[4],
};

export const lookFor = (who: string): Look => {
  if (CAST[who]) return CAST[who];
  let h = 0;
  for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return VILLAGERS[h % VILLAGERS.length];
};
