/**
 * One continuous recording for the whole video, instead of one clip per line.
 *
 * Why: a voice made line by line starts cold every time, and the engine then puts the same silence after each shot.
 * Both make a good voice sound robotic. With a take, the pauses are the storyteller's own and the shots follow them.
 *
 *   node scripts/render-episode.mjs episodes/x.json --take my-take.wav [--take-words my-take.json]
 *
 * The take must say the script's lines in order. Word times come from Whisper (mlx_whisper), or from a JSON list
 * [{ "text": "They", "start": 0.12, "end": 0.30 }, ...] in seconds.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

const bare = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const split = (t) => t.split(/\s+/).filter((w) => bare(w));

/** Word times from Whisper: [{ text, start, end }]. Throws when Whisper is missing or hears nothing. */
export const hearWords = (wav, tmpDir) => {
  const cmd = process.env.WHISPER_CMD ?? "mlx_whisper";
  const model = process.env.WHISPER_MODEL ?? "mlx-community/whisper-large-v3-turbo";
  mkdirSync(tmpDir, { recursive: true });
  const out = path.join(tmpDir, `${path.basename(wav, path.extname(wav))}.json`);
  rmSync(out, { force: true });
  const r = spawnSync(cmd, [wav, "--model", model, "--word-timestamps", "True", "--output-format", "json", "--output-dir", tmpDir], { encoding: "utf8" });
  if (r.error) throw new Error(`${cmd} is not installed (uv tool install mlx-whisper), or pass --take-words`);
  if (r.status !== 0 || !existsSync(out)) throw new Error(`${cmd} failed: ${(r.stderr ?? "").trim().split("\n").pop()}`);
  const words = (JSON.parse(readFileSync(out, "utf8")).segments ?? []).flatMap((s) => s.words ?? []).map((w) => ({ text: w.word.trim(), start: w.start, end: w.end }));
  if (!words.length) throw new Error("Whisper heard no words in the take");
  return words;
};

/**
 * Gives every script word a time. The words are matched in order (like a text diff), so a misheard, missing or extra
 * word only affects itself: its time is filled in from its neighbours.
 */
export const alignWords = (script, heard) => {
  const h = heard.filter((w) => bare(w.text));
  const n = script.length, m = h.length;
  const cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i && j ? 0 : i + j)));
  const sub = (i, j) => (bare(script[i - 1]) === bare(h[j - 1].text) ? 0 : 1.5);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) cost[i][j] = Math.min(cost[i - 1][j - 1] + sub(i, j), cost[i - 1][j] + 1, cost[i][j - 1] + 1);
  const times = Array(n).fill(null);
  let matched = 0;
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (cost[i][j] === cost[i - 1][j - 1] + sub(i, j)) {
      times[i - 1] = { start: h[j - 1].start, end: h[j - 1].end };
      if (!sub(i, j)) matched++;
      i--; j--;
    } else if (cost[i][j] === cost[i - 1][j] + 1) i--;
    else j--;
  }
  for (let i = 0; i < n; i++) {
    if (times[i]) continue;
    let k = i;
    while (k < n && !times[k]) k++;
    const from = i ? times[i - 1].end : Math.max(0, (times[k]?.start ?? 0) - 0.3 * (k - i));
    const to = times[k]?.start ?? from + 0.3 * (k - i);
    for (let q = i; q < k; q++) times[q] = { start: from + ((to - from) * (q - i)) / (k - i), end: from + ((to - from) * (q - i + 1)) / (k - i) };
    i = k - 1;
  }
  return { times, matched: matched / n };
};

/**
 * Puts exact frames on every shot and line (`start`, `frames`) and returns the pieces of the take to play.
 * A cut lands just before the next shot's first word, so each pause belongs to the shot that earned it.
 */
export const timeTake = (ep, heard, takeSec, FPS = 30) => {
  const EARLY = 0.12; // cut this long before the next word
  const all = ep.shots.flatMap((s) => (s.lines ?? []).flatMap((l) => split(l.text)));
  const { times, matched } = alignWords(all, heard);
  const warnings = [];
  let at = 0;
  const spoken = ep.shots.map((s) => {
    const lines = (s.lines ?? []).map((l) => {
      const ws = split(l.text);
      const t = times.slice(at, at + ws.length);
      at += ws.length;
      return { l, ws, t };
    });
    return lines.length ? { lines, from: lines[0].t[0].start } : null;
  });
  const last = spoken.reduce((a, s, i) => (s ? i : a), 0);
  const pieces = [];
  let frame = 0; // where we are in the video
  let head = 0; // where we are in the take, in frames
  let piece = null;
  ep.shots.forEach((s, i) => {
    s.start = frame;
    const sp = spoken[i];
    if (!sp) {
      // Nobody speaks here (a stat card): the take waits.
      s.frames = Math.round((s.seconds ?? 2) * FPS);
      frame += s.frames;
      piece = null;
      return;
    }
    const next = spoken.slice(i + 1).find(Boolean);
    const end = next ? Math.round(Math.max(sp.from + 0.2, next.from - EARLY) * FPS) : Math.round(takeSec * FPS);
    const used = Math.max(1, end - head);
    // A reveal can ask for a longer silence than the storyteller left ("pause" on the next shot's first line).
    const nextShot = ep.shots.slice(i + 1).find((x) => (x.lines ?? []).length);
    const natural = next ? next.from - sp.lines.at(-1).t.at(-1).end : 0;
    const hold = next ? Math.max(0, Math.round(((nextShot.lines[0].pause ?? 0) - natural) * FPS)) : 0;
    if (!piece) pieces.push((piece = { start: frame, from: head, frames: 0 }));
    piece.frames += used;
    for (const { l, ws, t } of sp.lines) {
      const a = t[0].start, b = Math.max(a + 0.1, t.at(-1).end);
      l.start = Math.max(0, Math.round(a * FPS) - head);
      l.frames = Math.max(1, Math.round((b - a) * FPS));
      l.durationSec = l.frames / FPS;
      l.words = ws.map((w, k) => {
        const startMs = Math.round((t[k].start - a) * 1000), endMs = Math.round((t[k].end - a) * 1000);
        return { text: (k ? " " : "") + w, startMs, endMs, timestampMs: Math.round((startMs + endMs) / 2), confidence: null, ...(/[.!?]$/.test(w) ? { pageBreakAfter: true } : {}) };
      });
      delete l.audio;
    }
    s.frames = i === last ? Math.max(used, sp.lines.at(-1).l.start + sp.lines.at(-1).l.frames + Math.round(1.2 * FPS), Math.round((s.outro ? s.seconds ?? 0 : 0) * FPS)) : used + hold;
    if (s.frames < 1.1 * FPS) warnings.push(`shots[${i}] is only ${(s.frames / FPS).toFixed(1)} s in this take`);
    frame += s.frames;
    head = end;
    if (hold) piece = null; // the take waits, then goes on
  });
  return { pieces, matched, warnings };
};
