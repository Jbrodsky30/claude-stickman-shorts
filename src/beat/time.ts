/**
 * One clock for everything. The voice take gives word times; cuts, poses, sounds and music hits are all
 * written as "on this word, plus or minus a bit", so nothing can drift apart.
 */
export interface Word { text: string; start: number; end: number }
export type Cue = [word: string, offset: number, sound: string, gainDb?: number, pan?: number];
export interface ShotDef { id: string; say: string; lead?: number; hold?: number; cues?: Cue[] }
export interface Shot { id: string; from: number; to: number; words: Word[]; cues: { t: number; sound: string; gain: number; pan: number }[] }

export const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
/** "mouth" = first time it is said in the shot, "the#2" = second, "" = the cut itself. */
export const wordAt = (words: Word[], key: string): number | undefined => {
  const [w, n] = key.split("#");
  return words.filter((x) => clean(x.text) === w)[Number(n ?? 1) - 1]?.start;
};
/** `hold` on a shot = at least this much quiet after its last word. Real takes rush the jokes, so make.sh opens the gap in the voice file too. */
export const openHolds = (defs: ShotDef[], words: Word[]) => {
  const cuts: { at: number; add: number }[] = [], out = words.map((w) => ({ ...w }));
  let i = 0, plus = 0;
  for (const d of defs) {
    for (const n = i + d.say.split(/\s+/).filter(Boolean).length; i < n; i++) if (out[i]) { out[i].start += plus; out[i].end += plus; }
    const a = words[i - 1], b = words[i], add = d.hold && a && b ? d.hold - (b.start - a.end) : 0;
    if (add > 0.02) { cuts.push({ at: (a.end + b.start) / 2, add }); plus += add; }
  }
  return { words: out, cuts };
};
/** Cuts land a hair before the word (default 2 frames): the eye needs the picture ready when the word arrives. */
export const LEAD = 0.067;
export const layoutShots = (defs: ShotDef[], words: Word[], tail: number): Shot[] => {
  let i = 0;
  const parts = defs.map((d) => {
    const n = d.say.split(/\s+/).filter(Boolean).length;
    const ws = words.slice(i, i + n);
    const got = ws.map((w) => clean(w.text)).join(" ");
    const want = d.say.split(/\s+/).filter(Boolean).map(clean).join(" ");
    if (got !== want) throw new Error(`shot ${d.id}: script says "${want}" but the voice says "${got}"`);
    i += n;
    return { d, ws };
  });
  if (i !== words.length) throw new Error(`${words.length - i} spoken words have no picture`);
  const starts = parts.map((p, k) => (k === 0 ? 0 : p.ws[0].start - (p.d.lead ?? LEAD)));
  return parts.map(({ d, ws }, k) => ({
    id: d.id, from: starts[k], to: starts[k + 1] ?? words[words.length - 1].end + tail, words: ws,
    cues: (d.cues ?? []).map(([w, off, sound, gain = 0, pan = 0]) => {
      const t = w ? wordAt(ws, w) : starts[k];
      if (t === undefined) throw new Error(`shot ${d.id}: no word "${w}"`);
      return { t: Math.max(0, t + off), sound, gain, pan };
    }),
  }));
};
