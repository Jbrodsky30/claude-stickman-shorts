import type { Caption } from "@remotion/captions";
import { textCaptions } from "../templates/Starter";
import type { Cue, EpisodeScript, Line, Shot } from "./types";

export const FPS = 30;
const LEAD = 0.3; // seconds before the first line of a shot
const GAP = 0.35; // seconds between lines
const TAIL = 0.5; // seconds after the last line
const WPS = 2.6; // words per second when there is no audio

export interface LaidLine extends Line {
  start: number; // frame within the shot
  frames: number;
  words: Caption[];
}
export interface LaidShot extends Omit<Shot, "lines"> {
  start: number; // frame within the episode
  frames: number;
  lines: LaidLine[];
}

/** Frames to add to the normal gap when a line inside a shot asks for a longer pause. */
const extraPause = (l: Line) => Math.max(0, Math.round(((l.pause ?? 0) - GAP) * FPS));

export const lineSeconds = (l: Line) => l.durationSec ?? l.text.split(/\s+/).filter(Boolean).length / WPS + 0.2;

const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Cue to seconds into the shot. A word cue ("sword") is the moment that word starts in the shot's lines, so
 * actions stay in time with the voice whatever its speed. Unknown words fall back to 0 (the validator rejects them).
 */
export const cueSeconds = (at: Cue | undefined, lines: LaidLine[]): number => {
  if (at === undefined) return 0;
  if (typeof at === "number") return at;
  for (const l of lines) {
    const ws = l.text.split(/\s+/).filter(Boolean);
    const i = ws.findIndex((w) => bare(w) === bare(at));
    if (i < 0) continue;
    // Whisper may split words differently; then use the word's share of the line instead.
    const ms = l.words.length === ws.length ? l.words[i].startMs : (i / ws.length) * (l.frames / FPS) * 1000;
    return l.start / FPS + ms / 1000;
  }
  return 0;
};

/** Turns the scene script into frame timings. Pure function, used for metadata and rendering. */
export const layout = (ep: EpisodeScript): { shots: LaidShot[]; total: number } => {
  let t = 0;
  // With one continuous take, scripts/take.mjs has already put the frames on every shot and line.
  const timed = ep.take ? (ep.shots as LaidShot[]) : null;
  const shots = ep.shots.map((s, i) => {
    let cur = Math.round(LEAD * FPS);
    const lines = (s.lines ?? []).map((l, j) => {
      if (timed) return timed[i].lines[j];
      const frames = Math.max(1, Math.round(lineSeconds(l) * FPS));
      if (j) cur += extraPause(l);
      const laid: LaidLine = { ...l, start: cur, frames, words: l.words ?? textCaptions(l.text, WPS) };
      cur += frames + Math.round(GAP * FPS);
      return laid;
    });
    const need = lines.length ? cur - Math.round(GAP * FPS) + Math.round(TAIL * FPS) : Math.round(2 * FPS);
    const frames = timed ? timed[i].frames : Math.max(need, Math.round((s.seconds ?? 0) * FPS));
    const fix = <T extends { at?: Cue }>(list?: T[]) => list?.map((e) => (e.at === undefined ? e : { ...e, at: cueSeconds(e.at, lines) }));
    const more = <T extends object>(o: T, keys: (keyof T)[]): T => {
      const r = { ...o };
      for (const k of keys) if (r[k] !== undefined) (r as Record<keyof T, unknown>)[k] = cueSeconds(r[k] as Cue, lines);
      return r;
    };
    const laid: LaidShot = {
      ...s, start: t, frames, lines,
      characters: s.characters?.map((c) => ({ ...c, then: fix(c.then) })),
      props: fix(s.props)?.map((p) => more(p, ["until", "go"])), features: fix(s.features)?.map((f) => more(f, ["off", "gone"])), levels: fix(s.levels)?.map((l) => more(l, ["until", "roll", "roll_end"])), flashes: fix(s.flashes), bangs: fix(s.bangs),
      placards: fix(s.placards)?.map((p) => (p.stamp_at === undefined ? p : { ...p, stamp_at: cueSeconds(p.stamp_at, lines) })), hud: fix(s.hud), message: s.message && fix([s.message])![0], effects: fix(s.effects), sfx: fix(s.sfx),
      camera: s.camera && more(s.camera, ["shakeAt", "punchAt"]),
    };
    t += frames;
    return laid;
  });
  return { shots, total: Math.max(1, t) };
};
