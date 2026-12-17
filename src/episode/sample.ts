import type { EpisodeScript } from "./types";

/** Default props for Remotion Studio. The real example lives in episodes/example.json. */
export const SAMPLE: EpisodeScript = {
  id: "sample",
  music: "drone",
  shots: [
    { set: "village", camera: { pan: 1 }, characters: [{ who: "villager1", x: 0.2 }, { who: "milo", action: "walk", from: 0.05, to: 0.5 }, { who: "villager3", x: 0.8, mood: "worried" }], lines: [{ text: "The village went quiet at sunset.", speaker: "narrator" }] },
    { set: "hall", camera: { push: 1.1 }, characters: [{ who: "milo", x: 0.6, action: "raise", mood: "surprised", facing: -1 }], effects: [{ type: "glow", who: "milo", at: 0.5 }, { type: "rays", who: "milo", at: 0.5 }], timer: { label: "TORCH TIME", from: 10 }, sfx: [{ name: "sparkle", at: 0.5 }], lines: [{ text: "Then the light found Milo.", highlight: ["MILO"] }] },
  ],
};
