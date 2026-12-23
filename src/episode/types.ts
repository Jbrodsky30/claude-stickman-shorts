import type { Caption } from "@remotion/captions";
import type { PlacardData } from "../kit/Placard";
import type { PropName } from "../kit/Props";

/** The scene script Claude writes. See docs/SCENE-SCRIPT.md and docs/episode.schema.json. */
export type Mood = "neutral" | "happy" | "sad" | "angry" | "worried" | "surprised" | "smug" | "scared" | "lying" | "terrified" | "grin" | "fake_sad";
export type Action =
  | "idle" | "walk" | "run" | "wave" | "raise" | "point" | "talk"
  | "push" | "swing" | "hit" | "kneel" | "sit" | "slip" | "faint" | "fall" | "tumble" | "panic" | "land" | "climb" | "eat" | "roar" | "rise" | "lurk" | "limp" | "jump" | "sleep" | "grabbed" | "flinch" | "grip" | "hidden" | "march" | "slide" | "dive" | "shoulder" | "hide_face" | "ride" | "hang" | "reach";
export type SetName = "village" | "hall" | "plain" | "home" | "cave" | "backend" | "ward" | "pit" | "closet" | "office" | "square" | "trophy" | "dining";
export type Framing = "wide" | "medium" | "close" | "over";
export type Theme = "gold" | "teal" | "red";

/** Seconds into the shot, or a word from one of the shot's lines ("sword" = when "sword" is spoken). */
export type Cue = number | string;

/** What a character does from a moment on. */
export interface Beat {
  action?: Action;
  to?: number; // walk or run end, or where a climb ends, 0..1
  target?: PropName; // eat: the prop Nibs eats
  facing?: 1 | -1;
  mood?: Mood;
  hold?: PropName | "none"; // front hand
  hold2?: PropName | "none"; // other hand
  helmets?: number; // how many borrowed helmets are stacked on the head
}

export interface CharacterCue extends Beat {
  who: string; // cast id, e.g. "milo" (see src/cast/cast.ts)
  x?: number; // 0..1 of frame width (standing position)
  from?: number; // walk start, 0..1
  scale?: number; // size multiplier, default 1
  up?: number; // stands this many people over the floor (on a stage, on a machine)
  behind?: boolean; // drawn behind features with layer "mid" (a clerk behind a counter)
  cap?: "cut" | "none"; // milo: the top of his cap sliced off, or no cap
  cap_at?: number; // seconds into the shot when that happens (default: from the start)
  hat?: boolean; // nibs: wears Milo's sleeve on his head
  no_sleeves?: boolean; // milo: both sleeves gone
  sleeve?: boolean; // false: front sleeve bitten off and slime on him
  belt?: boolean; // true: wears the belt prop, lose it and the trousers drop. false: already lost
  tag?: string; // small name plate over the head, e.g. "F RANK"; on nibs it is a card on his collar
  then?: (Beat & { at: Cue })[]; // later beats, in order
}

export interface EffectCue {
  type: "glow" | "rays" | "heartbeat" | "trail"; // trail: light running from who to `to`
  who: string;
  to?: string; // trail: who it runs to
  at?: Cue;
  color?: string;
}

export interface PropCue {
  kind: PropName;
  x: number; // 0..1
  at?: Cue; // appears at this moment (default: there from the start)
  until?: Cue; // gone from this moment on
  to?: number; // slides to this x (0..1) over the shot
  y?: number; // height over the floor in character heights
  scale?: number;
  go?: Cue; // starts sliding to `to` at this moment instead of over the whole shot
  took?: number; // with go: seconds the slide takes, default 0.35
  to_y?: number; // height at the end of the slide
  angle?: number; // degrees
  front?: boolean; // drawn in front of the characters
  state?: "whole" | "dropped" | "broken";
}

export interface FeatureCue {
  type: "pit" | "staff_door" | "red_seal" | "grime" | "shaft" | "bite_door" | "lights_out" | "gate"
    | "job_light" | "gunk_wall" | "memories" | "sign_door" | "break_room" | "time_rack" | "mop_shadow" | "claw_shadow" | "goat_shadow" | "footprints" | "pay_window" | "painted_door" | "closet_door" | "crowd" | "art";
  name?: string; // art: which piece, see src/episode/Art.tsx
  layer?: "back" | "mid" | "front"; // art: behind everyone (default), in front of characters with `behind`, or in front of everyone
  y?: number; // art: 0..1 of the frame height
  scale?: number;
  flag?: string;
  kind?: PropName; // art move: which prop
  keys?: number[][]; // art: points in time, see the piece
  x?: number;
  at?: Cue; // staff_door: when it opens. red_seal: when it slams shut. grime: when it is wiped open. bite_door: when it bites. lights_out: when the lamps start going out (0 = already dark). gate: when it drops.
  width?: number; // pit width in character heights, default 0.8
  to?: number; // footprints: where they end, 0..1. mop_shadow: 1 = keeps coming closer
  gone?: Cue; // staff_door: when it turns into plain wall
  text?: string; // sign_door: what the sign says, | for a new line
  off?: Cue; // gate: when it opens again. closet_door: when it flies off. staff_door: when the lock is bitten out. claw_shadow: when it backs away
}

/** Small dark card with a name and a level, like a video game tag. Follows `who`, or sits at x, y (share of the frame). */
export interface LevelCue {
  name: string;
  lv: string; // "LV. 9"
  who?: string;
  x?: number;
  y?: number;
  at?: Cue;
  until?: Cue;
  roll?: Cue; // the number starts spinning like a slot machine
  roll_end?: Cue; // and stops on `end`
  end?: string;
  big?: boolean; // red edge and yellow number: this one is dangerous
  scale?: number;
}

export interface HudCue {
  title: string;
  lines?: string[];
  theme?: Theme; // teal = Nibs and the back end, gold = Crown / System, red = danger
  at?: Cue;
  side?: "left" | "right";
}

/** Stat card (end screen). Give only the rows the story has unlocked; the rest show as locked. */
export interface StatCardData {
  who?: string; // cast id for the portrait
  name: string;
  class: string;
  rank: string;
  theme?: Theme;
  level?: string | number;
  hp?: number;
  armor?: number;
  stats?: Record<string, number>; // up to 6, 0 to 20
  skills?: string[];
  gear?: string[];
  gear_label?: string; // heading over the gear row, default "Gear"
  highlight?: string[]; // stat keys, skills or gear that changed this episode
  note?: string; // one line at the bottom
}

export interface Line {
  speaker?: string; // "narrator" or a cast id (that character's mouth moves)
  text: string;
  highlight?: string[]; // words shown in yellow
  tone?: string; // how this line is said
  pause?: number; // with --take: at least this much silence (seconds) before the line.
  take?: number; // another number gives another reading
  audio?: string; // path under public/, e.g. "audio/voice/ep001-03.wav"
  // Filled in by scripts/render-episode.mjs, never written by hand:
  durationSec?: number;
  words?: Caption[];
}

export interface Shot {
  set: SetName;
  framing?: Framing; // default medium
  focus?: string; // close / over: who the camera looks at (default first character)
  over?: string; // over: whose shoulder we look past (cast id, drawn big from behind)
  seconds?: number; // minimum length; the shot grows to fit its lines
  camera?: { push?: number; pan?: number; shake?: number; shakeAt?: Cue; punch?: number; punchAt?: Cue }; // punch: a fast zoom in (1.2 = 20 percent) that stays
  characters?: CharacterCue[];
  props?: PropCue[];
  features?: FeatureCue[];
  placards?: (PlacardData & { at?: Cue; stamp_at?: Cue })[]; // things with writing on them
  bangs?: { text: string; x?: number; y?: number; at?: Cue }[]; // comic sound words
  hud?: HudCue[];
  levels?: LevelCue[];
  flashes?: { at?: Cue; color?: string }[]; // one bright blink with speed lines, for a hit
  card?: StatCardData;
  hold?: number; // with a take: extra seconds of picture after the last word of this shot
  stamp?: string; // big words at the top for the first two seconds, e.g. "Ten minutes earlier"
  message?: { from: string; text: string; at?: Cue }; // a phone text sliding in at the top
  outro_at?: number; // seconds of quiet before the outro text appears
  outro?: string; // closing shot: this line big, plus LIKE and SUBSCRIBE; captions are hidden
  effects?: EffectCue[];
  timer?: { label: string; from: number; color?: string };
  sfx?: { name: string; at?: Cue; volume?: number }[];
  lines?: Line[];
}

export interface EpisodeScript {
  id: string;
  title?: string;
  music?: "drone" | "none";
  tones?: Record<string, string>; // speaker -> how they always sound, for voice models that take directions
  voices?: Record<string, string>; // speaker -> TTS voice id, e.g. { "narrator": "af_heart", "milo": "am_adam" }
  take?: { audio: string; pieces: { start: number; from: number; frames: number }[] }; // made by render-episode.mjs --take
  midpoint_shot?: number; // 0 based index of the first shot of Part 2 (Instagram split)
  shots: Shot[];
}
