import type { Caption } from "@remotion/captions";
import { textCaptions } from "../templates/Starter";
import type { EpisodeScript, Line, Shot } from "./types";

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

export const lineSeconds = (l: Line) => l.durationSec ?? l.text.split(/\s+/).filter(Boolean).length / WPS + 0.2;

/** Turns the scene script into frame timings. Pure function, used for metadata and rendering. */
export const layout = (ep: EpisodeScript): { shots: LaidShot[]; total: number } => {
  let t = 0;
  const shots = ep.shots.map((s) => {
    let cur = Math.round(LEAD * FPS);
    const lines = (s.lines ?? []).map((l) => {
      const frames = Math.max(1, Math.round(lineSeconds(l) * FPS));
      const laid: LaidLine = { ...l, start: cur, frames, words: l.words ?? textCaptions(l.text, WPS) };
      cur += frames + Math.round(GAP * FPS);
      return laid;
    });
    const need = lines.length ? cur - Math.round(GAP * FPS) + Math.round(TAIL * FPS) : Math.round(2 * FPS);
    const frames = Math.max(need, Math.round((s.seconds ?? 0) * FPS));
    const laid: LaidShot = { ...s, start: t, frames, lines };
    t += frames;
    return laid;
  });
  return { shots, total: Math.max(1, t) };
};
