import type { Caption } from "@remotion/captions";

/** The scene script Claude writes. See docs/SCENE-SCRIPT.md and docs/episode.schema.json. */
export type Mood = "neutral" | "happy" | "sad" | "angry" | "worried" | "surprised";
export type Action = "idle" | "walk" | "wave" | "raise" | "point" | "talk";
export type SetName = "village" | "hall" | "plain" | "home" | "cave" | "backend" | "ward";

export interface CharacterCue {
  who: string; // cast id, e.g. "milo" (see src/cast/cast.ts)
  action?: Action;
  x?: number; // 0..1 of frame width (standing position)
  from?: number; // walk start, 0..1
  to?: number; // walk end, 0..1
  facing?: 1 | -1;
  mood?: Mood;
  scale?: number; // size multiplier, default 1
}

export interface EffectCue {
  type: "glow" | "rays";
  who: string;
  at?: number; // seconds into the shot
  color?: string;
}

export interface Line {
  speaker?: string; // "narrator" or a cast id (that character's mouth moves)
  text: string;
  highlight?: string[]; // words shown in yellow
  audio?: string; // path under public/, e.g. "audio/voice/ep001-03.wav"
  // Filled in by scripts/render-episode.mjs, never written by hand:
  durationSec?: number;
  words?: Caption[];
}

export interface Shot {
  set: SetName;
  seconds?: number; // minimum length; the shot grows to fit its lines
  camera?: { push?: number; pan?: number; shake?: number };
  characters?: CharacterCue[];
  effects?: EffectCue[];
  timer?: { label: string; from: number; color?: string };
  sfx?: { name: string; at?: number; volume?: number }[];
  lines?: Line[];
}

export interface EpisodeScript {
  id: string;
  title?: string;
  music?: "drone" | "none";
  voices?: Record<string, string>; // speaker -> TTS voice id, e.g. { "narrator": "af_heart", "milo": "am_adam" }
  midpoint_shot?: number; // 0 based index of the first shot of Part 2 (Instagram split)
  shots: Shot[];
}
