#!/usr/bin/env node
/**
 * Render a scene script (episode JSON) to video.
 *
 *   node scripts/render-episode.mjs episodes/example.json [--format wide|tall|both] [--out-dir out/<id>] [--voices]
 *
 *   --format   wide = 1920x1080 (YouTube), tall = 1080x1920 (TikTok, Reels, Shorts), both (default)
 *   --out-dir  where the MP4s go (default out/<id>)
 *   --voices   make each line's voice with a text to speech server first (see scripts/voiceover.mjs:
 *              TTS_URL, TTS_MODEL, TTS_API_KEY). Voice per speaker comes from the script's "voices" map,
 *              else the VOICE env var. If speech fails, that line is timed silently and a warning is returned.
 *
 * Env: BROWSER_EXECUTABLE (optional path to Chrome), CONCURRENCY (default 4).
 * Progress goes to stderr. The LAST line on stdout is JSON:
 *   {"ok":true,"id":"ep001","files":["out/ep001/ep001-wide.mp4",...],"durationSec":42.1,
 *    "shotTimes":[0,3.2,...],"splitAt":20.4,"warnings":[]}
 *   With "midpoint_shot": N in the script, the tall video is also cut into <id>-tall-part1.mp4 and
 *   <id>-tall-part2.mp4 at the start of shot N (0 based), for Instagram Part 1 / Part 2.
 *   {"ok":false,"error":"..."}   (exit code 1)
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const log = (...a) => console.error("[render-episode]", ...a);
const fail = (error) => {
  console.log(JSON.stringify({ ok: false, error }));
  process.exit(1);
};

const args = process.argv.slice(2);
const opt = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args.splice(i, 2)[1] : def;
};
const has = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 && Boolean(args.splice(i, 1));
};
const format = opt("--format", "both");
let outDir = opt("--out-dir", null);
const voices = has("--voices");
const scriptPath = args[0];
if (!scriptPath) fail("usage: node scripts/render-episode.mjs <episode.json> [--format wide|tall|both] [--out-dir dir] [--voices]");
if (!["wide", "tall", "both"].includes(format)) fail(`--format must be wide, tall or both (got ${format})`);

let ep;
try {
  ep = JSON.parse(readFileSync(path.resolve(scriptPath), "utf8"));
} catch (e) {
  fail(`could not read ${scriptPath}: ${e.message}`);
}

// ---- Validate (kept simple and readable; full schema in docs/episode.schema.json)
const SETS = ["village", "hall", "plain", "home", "cave", "backend", "ward"];
const ACTIONS = ["idle", "walk", "wave", "raise", "point", "talk"];
const MOODS = ["neutral", "happy", "sad", "angry", "worried", "surprised"];
const errors = [];
if (!ep || typeof ep.id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(ep.id)) errors.push('"id" must be letters, numbers, - or _');
if (!Array.isArray(ep?.shots) || ep.shots.length === 0) errors.push('"shots" must be a non-empty list');
(ep?.shots ?? []).forEach((s, i) => {
  const at = `shots[${i}]`;
  if (!SETS.includes(s.set)) errors.push(`${at}.set must be one of ${SETS.join(", ")}`);
  (s.characters ?? []).forEach((c, j) => {
    if (typeof c.who !== "string") errors.push(`${at}.characters[${j}].who is required`);
    if (c.action && !ACTIONS.includes(c.action)) errors.push(`${at}.characters[${j}].action must be one of ${ACTIONS.join(", ")}`);
    if (c.mood && !MOODS.includes(c.mood)) errors.push(`${at}.characters[${j}].mood must be one of ${MOODS.join(", ")}`);
  });
  (s.lines ?? []).forEach((l, j) => {
    if (typeof l.text !== "string" || !l.text.trim()) errors.push(`${at}.lines[${j}].text is required`);
  });
});
if (errors.length) fail(`script problems: ${errors.join("; ")}`);

const warnings = [];
outDir = path.resolve(outDir ?? path.join(root, "out", ep.id));
mkdirSync(outDir, { recursive: true });

const probeSeconds = (file) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  const n = Number(r.stdout.trim());
  return Number.isFinite(n) && n > 0 ? n : null;
};
const evenWords = (text, sec) => {
  const ws = text.split(/\s+/).filter(Boolean);
  return ws.map((w, i) => {
    const startMs = Math.round((i / ws.length) * sec * 1000);
    const endMs = Math.round(((i + 1) / ws.length) * sec * 1000);
    return { text: (i ? " " : "") + w, startMs, endMs, timestampMs: (startMs + endMs) / 2, confidence: null };
  });
};

// ---- Voices + audio facts
const timingEstimated = [];
ep.shots.forEach((s, i) => {
  (s.lines ?? []).forEach((l, j) => {
    if (voices && !l.audio) {
      const name = `${ep.id}-s${String(i + 1).padStart(2, "0")}-l${String(j + 1).padStart(2, "0")}`;
      const voice = ep.voices?.[l.speaker ?? "narrator"] ?? ep.voices?.narrator ?? process.env.VOICE;
      if (!voice) warnings.push(`no voice for speaker "${l.speaker ?? "narrator"}" (set "voices" in the script or VOICE); line timed silently`);
      else {
        const r = spawnSync("node", [path.join(root, "scripts/voiceover.mjs"), name, l.text, "--voice", voice, "--trim", "--loud", "-16"], { cwd: root, encoding: "utf8" });
        if (r.status === 0) {
          l.audio = `audio/voice/${name}.wav`;
          const capLine = (r.stdout || "").split("\n").find((x) => x.startsWith("captions"));
          if (capLine) log(`${name}: ${capLine.replace(/^captions\s+\S+\s*/, "")}`);
          if (/estimated|speech regions/.test(capLine ?? "")) timingEstimated.push(name);
        }
        else warnings.push(`voice failed for ${name}: ${(r.stderr || r.stdout || "").trim().split("\n").pop()}`);
      }
    }
    if (l.audio) {
      const file = path.join(root, "public", l.audio);
      if (!existsSync(file)) {
        warnings.push(`missing audio ${l.audio}; line timed silently`);
        delete l.audio;
        return;
      }
      const sec = probeSeconds(file);
      if (!sec) {
        warnings.push(`could not read length of ${l.audio}; line timed silently`);
        delete l.audio;
        return;
      }
      l.durationSec = sec;
      const capFile = path.join(root, "public/captions", `${path.basename(l.audio, path.extname(l.audio))}.json`);
      l.words = existsSync(capFile) ? JSON.parse(readFileSync(capFile, "utf8")) : evenWords(l.text, sec);
    }
  });
  (s.sfx ?? []).forEach((x) => {
    if (!existsSync(path.join(root, "public/audio/sfx", `${x.name}.wav`))) warnings.push(`unknown sound effect "${x.name}" (skipped)`);
  });
  s.sfx = (s.sfx ?? []).filter((x) => existsSync(path.join(root, "public/audio/sfx", `${x.name}.wav`)));
});

if (timingEstimated.length) warnings.push(`estimated caption timing (no Whisper) for ${timingEstimated.length} line(s)`);

// ---- Shot timing (same rules as src/episode/layout.ts: keep the two in sync)
const FPS = 30, LEAD = 0.3, GAP = 0.35, TAIL = 0.5, WPS = 2.6;
const lineSec = (l) => l.durationSec ?? l.text.split(/\s+/).filter(Boolean).length / WPS + 0.2;
const shotTimes = [];
{
  let t = 0;
  for (const s of ep.shots) {
    let cur = Math.round(LEAD * FPS);
    const ls = s.lines ?? [];
    for (const l of ls) cur += Math.max(1, Math.round(lineSec(l) * FPS)) + Math.round(GAP * FPS);
    const need = ls.length ? cur - Math.round(GAP * FPS) + Math.round(TAIL * FPS) : Math.round(2 * FPS);
    const frames = Math.max(need, Math.round((s.seconds ?? 0) * FPS));
    shotTimes.push(+(t / FPS).toFixed(3));
    t += frames;
  }
}
const mid = ep.midpoint_shot;
if (mid != null && !(Number.isInteger(mid) && mid > 0 && mid < ep.shots.length)) {
  warnings.push(`midpoint_shot must be a shot index between 1 and ${ep.shots.length - 1}; no Part 1 / Part 2 split made`);
}
const splitAt = Number.isInteger(mid) && mid > 0 && mid < ep.shots.length ? shotTimes[mid] : null;

// ---- Render
const formats = format === "both" ? ["wide", "tall"] : [format];
const files = [];
const browser = process.env.BROWSER_EXECUTABLE ? ["--browser-executable", process.env.BROWSER_EXECUTABLE] : [];
for (const f of formats) {
  const propsFile = path.join(outDir, `${ep.id}-${f}.props.json`);
  writeFileSync(propsFile, JSON.stringify({ script: ep, format: f }));
  const raw = path.join(outDir, `${ep.id}-${f}.raw.mp4`);
  const final = path.join(outDir, `${ep.id}-${f}.mp4`);
  log(`rendering ${f}…`);
  try {
    execFileSync("npx", ["remotion", "render", "src/index.ts", "Episode", raw, `--props=${propsFile}`, `--concurrency=${process.env.CONCURRENCY ?? 4}`, ...browser], { cwd: root, stdio: ["ignore", process.stderr, process.stderr] });
  } catch (e) {
    fail(`render failed for ${f}: ${e.message}`);
  }
  // Final loudness to -17 LUFS (platform friendly). Video stream is copied, not re-encoded.
  const hasAudio = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", raw], { encoding: "utf8" }).stdout.trim() !== "";
  const ff = hasAudio
    ? ["-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-17:TP=-1.5:LRA=11", "-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", final]
    : ["-v", "error", "-y", "-i", raw, "-c", "copy", final];
  const r = spawnSync("ffmpeg", ff, { stdio: ["ignore", "ignore", process.stderr] });
  if (r.status !== 0) fail(`ffmpeg loudness pass failed for ${f}`);
  spawnSync("rm", ["-f", raw]);
  files.push(path.relative(process.cwd(), final));
  // Instagram style Part 1 / Part 2 of the tall video, cut at the start of the midpoint shot.
  if (f === "tall" && splitAt != null) {
    const p1 = path.join(outDir, `${ep.id}-tall-part1.mp4`);
    const p2 = path.join(outDir, `${ep.id}-tall-part2.mp4`);
    const enc = ["-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"];
    const a = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", final, "-t", String(splitAt), ...enc, p1], { stdio: ["ignore", "ignore", process.stderr] });
    const b = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(splitAt), "-i", final, ...enc, p2], { stdio: ["ignore", "ignore", process.stderr] });
    if (a.status === 0 && b.status === 0) files.push(path.relative(process.cwd(), p1), path.relative(process.cwd(), p2));
    else warnings.push("Part 1 / Part 2 split failed");
  }
}

const durationSec = probeSeconds(path.resolve(files[0])) ?? 0;
console.log(JSON.stringify({ ok: true, id: ep.id, files, durationSec, shotTimes, splitAt, warnings }));
