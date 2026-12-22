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
    const nextLine = ep.shots.slice(i + 1).find((x) => (x.lines ?? []).length)?.lines[0];
    const end = next ? Math.round(Math.max(sp.from + 0.2, next.from - EARLY) * FPS) : Math.round(takeSec * FPS);
    const base = head;
    let waited = 0; // frames added inside this shot
    const play = (to) => {
      const frames = to - head;
      if (frames <= 0) return;
      if (!piece) pieces.push((piece = { start: s.start + (head - base) + waited, from: head, frames: 0 }));
      piece.frames += frames;
      head = to;
    };
    // A line can ask for more silence than the storyteller left ("pause"). The picture holds and the take waits.
    const missing = (line, startsAt, before) => Math.max(0, Math.round(((line?.pause ?? 0) - (startsAt - before)) * FPS));
    sp.lines.forEach(({ l, ws, t }, k) => {
      const a = t[0].start, b = Math.max(a + 0.1, t.at(-1).end);
      const hold = k ? missing(l, a, sp.lines[k - 1].t.at(-1).end) : 0;
      if (hold) {
        play(Math.round((a - EARLY) * FPS));
        waited += hold;
        piece = null;
      }
      l.start = Math.max(0, Math.round(a * FPS) - base + waited);
      l.frames = Math.max(1, Math.round((b - a) * FPS));
      l.durationSec = l.frames / FPS;
      l.words = ws.map((w, n) => {
        const startMs = Math.round((t[n].start - a) * 1000), endMs = Math.round((t[n].end - a) * 1000);
        return { text: (n ? " " : "") + w, startMs, endMs, timestampMs: Math.round((startMs + endMs) / 2), confidence: null, ...(/[.!?]$/.test(w) ? { pageBreakAfter: true } : {}) };
      });
      delete l.audio;
    });
    play(end);
    const used = end - base + waited;
    const after = next ? missing(nextLine, next.from, sp.lines.at(-1).t.at(-1).end) : 0;
    if (after) piece = null;
    const tail = sp.lines.at(-1).l;
    s.frames = i === last ? Math.max(used, tail.start + tail.frames + Math.round(1.2 * FPS), Math.round((s.outro ? s.seconds ?? 0 : 0) * FPS)) : Math.max(1, used + after);
    if (s.frames < 1.1 * FPS) warnings.push(`shots[${i}] is only ${(s.frames / FPS).toFixed(1)} s in this take`);
    frame += s.frames;
  });
  return { pieces, matched, warnings };
};
