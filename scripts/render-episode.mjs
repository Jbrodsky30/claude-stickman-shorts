#!/usr/bin/env node
/**
 * Render a scene script (episode JSON) to video.
 *
 *   node scripts/render-episode.mjs episodes/example.json [--format wide|tall|both] [--out-dir out/<id>] [--voices] [--check]
 *
 *   --format   wide = 1920x1080 (YouTube), tall = 1080x1920 (TikTok, Reels, Shorts), both (default)
 *   --out-dir  where the MP4s go (default out/<id>)
 *   --take <wav>  use ONE recording of the whole script; shots follow its pauses. Best pacing. See scripts/take.mjs.
 *              --take-words <json> gives word times ([{text,start,end}] in seconds) when Whisper is not installed.
 *   --voices   make each line's voice with a text to speech server first (see scripts/voiceover.mjs:
 *              TTS_URL, TTS_MODEL, TTS_API_KEY). Voice per speaker comes from the script's "voices" map,
 *              else the VOICE env var. If speech fails, that line is timed silently and a warning is returned.
 *
 *   --voice-only  leave out the script's music and sound effects, for when they are mixed separately
 *   --timing   work out the timing only: writes <id>.timed.json to --out-dir (every shot and word), renders nothing
 *   --check    only validate the script, render nothing (fast, no browser needed)
 *
 * Env: BROWSER_EXECUTABLE (optional path to Chrome), CONCURRENCY (default 4),
 *      SCALE (for example 0.5 for a quick half size draft).
 * Progress goes to stderr. The LAST line on stdout is JSON:
 *   {"ok":true,"id":"ep001","files":["out/ep001/ep001-wide.mp4",...],"durationSec":42.1,
 *    "shotTimes":[0,3.2,...],"splitAt":20.4,"loudness":{"ep001-wide.mp4":-17.0},"warnings":[]}
 *   With "midpoint_shot": N in the script, the tall video is also cut into <id>-tall-part1.mp4 and
 *   <id>-tall-part2.mp4 at the start of shot N (0 based), for Instagram Part 1 / Part 2.
 *   {"ok":false,"error":"..."}   (exit code 1)
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hearWords, quietFinder, readWav, timeTake } from "./take.mjs";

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
const voiceOnly = has("--voice-only");
const timingOnly = has("--timing");
const takeFile = opt("--take", null);
const takeWords = opt("--take-words", null);
if (voices && takeFile) fail("use --voices (one clip per line) or --take (one recording for the whole video), not both");
const scriptPath = args.find((a) => !a.startsWith("--"));
if (!scriptPath) fail("usage: node scripts/render-episode.mjs <episode.json> [--format wide|tall|both] [--out-dir dir] [--voices]");
if (!["wide", "tall", "both"].includes(format)) fail(`--format must be wide, tall or both (got ${format})`);

let ep;
try {
  ep = JSON.parse(readFileSync(path.resolve(scriptPath), "utf8"));
} catch (e) {
  fail(`could not read ${scriptPath}: ${e.message}`);
}

// ---- Validate against docs/episode.schema.json (the one source of truth), then a few checks a schema can't do.
// Wrong values stop the render. Unknown keys are only a warning, so a stray note never kills a run.
const warnings = [];
const errors = [];
const typeOf = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : Number.isInteger(v) ? "integer" : typeof v);
const check = (v, sc, at) => {
  const t = typeOf(v);
  if (sc.enum && !sc.enum.includes(v)) return void errors.push(`${at} must be one of ${sc.enum.join(", ")} (got ${JSON.stringify(v)})`);
  if (sc.type && ![sc.type].flat().some((k) => k === t || (k === "number" && t === "integer"))) return void errors.push(`${at} must be ${[sc.type].flat().join(" or ")}`);
  if (typeof v === "number") {
    if (sc.minimum != null && v < sc.minimum) errors.push(`${at} must be at least ${sc.minimum}`);
    if (sc.maximum != null && v > sc.maximum) errors.push(`${at} must be at most ${sc.maximum}`);
  }
  if (typeof v === "string") {
    if (sc.pattern && !new RegExp(sc.pattern).test(v)) errors.push(`${at} must match ${sc.pattern}`);
    if (sc.minLength && !v.trim()) errors.push(`${at} is required`);
    if (sc.maxLength && v.length > sc.maxLength) warnings.push(`${at} is longer than ${sc.maxLength} letters and may not fit`);
  }
  if (t === "array") {
    if (sc.minItems && v.length < sc.minItems) errors.push(`${at} must not be empty`);
    if (sc.maxItems && v.length > sc.maxItems) errors.push(`${at} can have at most ${sc.maxItems}`);
    if (sc.items) v.forEach((x, i) => check(x, sc.items, `${at}[${i}]`));
  }
  if (t === "object") {
    for (const k of sc.required ?? []) if (v[k] === undefined) errors.push(`${at}.${k} is required`);
    for (const [k, x] of Object.entries(v)) {
      if (sc.properties?.[k]) check(x, sc.properties[k], at === "script" ? k : `${at}.${k}`);
      else if (sc.additionalProperties === false) warnings.push(`${at}.${k} is not a known field (ignored)`);
      else if (typeof sc.additionalProperties === "object") check(x, sc.additionalProperties, `${at}.${k}`);
    }
  }
};
check(ep, JSON.parse(readFileSync(path.join(root, "docs/episode.schema.json"), "utf8")), "script");
if (!errors.length) {
  const bare = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
  ep.shots.forEach((s, i) => {
    const at = `shots[${i}]`;
    const chars = s.characters ?? [];
    const said = new Set((s.lines ?? []).flatMap((l) => l.text.split(/\s+/).map(bare)));
    const cue = (v, where) => {
      if (typeof v === "string" && !said.has(bare(v))) errors.push(`${where} is the word "${v}", but nobody says it in this shot`);
    };
    cue(s.camera?.shakeAt, `${at}.camera.shakeAt`);
    for (const list of ["props", "features", "placards", "bangs", "hud", "effects", "sfx"]) (s[list] ?? []).forEach((e, j) => cue(e.at, `${at}.${list}[${j}].at`));
    (s.features ?? []).forEach((f, j) => cue(f.off, `${at}.features[${j}].off`));
    (s.props ?? []).forEach((p, j) => cue(p.until, `${at}.props[${j}].until`));
    (s.placards ?? []).forEach((p, j) => cue(p.stamp_at, `${at}.placards[${j}].stamp_at`));
    cue(s.message?.at, `${at}.message.at`);
    const pit = (s.features ?? []).some((f) => f.type === "pit");
    chars.forEach((c, j) => {
      [c, ...(c.then ?? [])].forEach((b, k) => {
        const where = k ? `${at}.characters[${j}].then[${k - 1}]` : `${at}.characters[${j}]`;
        if (k) cue(b.at, `${where}.at`);
        if (b.action === "eat") {
          const has = (o) => [o, ...(o.then ?? [])].some((h) => h.hold === b.target || h.hold2 === b.target) || (b.target === "belt" && o.belt);
          if (c.who !== "nibs") errors.push(`${where}: only nibs can eat`);
          if (!b.target) errors.push(`${where}: eat needs a target`);
          else if (!chars.some((o) => o !== c && has(o)) && !(s.props ?? []).some((p) => p.kind === b.target)) errors.push(`${where}: nobody holds "${b.target}" and it is not in props, so Nibs has nothing to eat`);
        }
        if (["fall", "climb", "rise", "lurk"].includes(b.action) && !pit) warnings.push(`${where}: "${b.action}" looks right only with a pit in features`);
      });
    });
    if (s.framing === "over" && !s.over) errors.push(`${at}: framing over needs "over" (whose shoulder)`);
    if (s.focus && !chars.some((c) => c.who === s.focus)) errors.push(`${at}.focus "${s.focus}" is not in characters`);
    (s.effects ?? []).forEach((e, j) => { if (!chars.some((c) => c.who === e.who)) warnings.push(`${at}.effects[${j}]: "${e.who}" is not in the shot`); });
    const next = ep.shots[i + 1];
    if (next && s.framing && s.framing === next.framing && s.set === next.set && ep.shots[i + 2]?.framing === s.framing) warnings.push(`${at} to shots[${i + 2}] all use framing ${s.framing} in the same set; vary it`);
  });
}
if (errors.length) fail(`script problems: ${errors.join("; ")}`);
if (args.includes("--check")) {
  console.log(JSON.stringify({ ok: true, id: ep.id, checked: true, warnings }));
  process.exit(0);
}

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

if (!ep.shots.at(-1).outro) warnings.push('the last shot has no "outro" (Full story in bio, like and subscribe)');

// ---- Voices + audio facts
const timingEstimated = [];
ep.shots.forEach((s, i) => {
  (s.lines ?? []).forEach((l, j) => {
    if (voices && !l.audio) {
      const name = `${ep.id}-s${String(i + 1).padStart(2, "0")}-l${String(j + 1).padStart(2, "0")}`;
      const voice = ep.voices?.[l.speaker ?? "narrator"] ?? ep.voices?.narrator ?? process.env.VOICE;
      if (!voice) warnings.push(`no voice for speaker "${l.speaker ?? "narrator"}" (set "voices" in the script or VOICE); line timed silently`);
      else {
        const who = l.speaker ?? "narrator";
        const tone = [ep.tones?.[who], l.tone].filter(Boolean).join(" ");
        const extra = [...(tone ? ["--tone", tone] : []), "--take", String(l.take ?? 1)];
        // An unchanged line keeps its recording, so fixing one line never changes the others.
        const wav = path.join(root, "public/audio/voice", `${name}.wav`);
        const keyFile = `${wav}.key`;
        const key = JSON.stringify([l.text, voice, tone, l.take ?? 1, process.env.TTS_MODEL ?? "", process.env.TTS_URL ?? ""]);
        if (existsSync(wav) && existsSync(path.join(root, "public/captions", `${name}.json`)) && existsSync(keyFile) && readFileSync(keyFile, "utf8") === key) {
          l.audio = `audio/voice/${name}.wav`;
        } else {
        rmSync(keyFile, { force: true });
        const r = spawnSync("node", [path.join(root, "scripts/voiceover.mjs"), name, l.text, "--voice", voice, "--trim", "--loud", "-16", ...extra], { cwd: root, encoding: "utf8" });
        if (r.status === 0) {
          l.audio = `audio/voice/${name}.wav`;
          writeFileSync(keyFile, key);
          const capLine = (r.stdout || "").split("\n").find((x) => x.startsWith("captions"));
          if (capLine) log(`${name}: ${capLine.replace(/^captions\s+\S+\s*/, "")}`);
          if (/estimated|speech regions/.test(capLine ?? "")) timingEstimated.push(name);
        }
        else warnings.push(`voice failed for ${name}: ${(r.stderr || r.stdout || "").trim().split("\n").pop()}`);
        }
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

// ---- One continuous take: the recording decides the timing
if (takeFile) {
  const src = path.resolve(takeFile);
  if (!existsSync(src)) fail(`no such file: ${takeFile}`);
  const rel = `audio/voice/${ep.id}-take.wav`;
  const wav = path.join(root, "public", rel);
  mkdirSync(path.dirname(wav), { recursive: true });
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-ar", "48000", "-ac", "1", wav], { encoding: "utf8" });
  if (r.status !== 0) fail(`could not read the take: ${r.stderr.trim()}`);
  let timed;
  try {
    const heard = takeWords ? JSON.parse(readFileSync(path.resolve(takeWords), "utf8")) : hearWords(wav, path.join(root, "out/.whisper"));
    timed = timeTake(ep, heard, probeSeconds(wav) ?? 0, 30, quietFinder(readWav(wav)));
  } catch (e) {
    fail(`could not time the take: ${e.message}`);
  }
  if (timed.matched < 0.8) fail(`the take does not match the script: only ${Math.round(timed.matched * 100)}% of the words are the same`);
  if (timed.matched < 1) log(`take: ${Math.round(timed.matched * 100)}% of the words matched, the rest are timed from their neighbours`);
  warnings.push(...timed.warnings);
  ep.take = { audio: rel, pieces: timed.pieces };
}

// ---- Shot timing (same rules as src/episode/layout.ts: keep the two in sync)
const FPS = 30, LEAD = 0.3, GAP = 0.35, TAIL = 0.5, WPS = 2.6;
const lineSec = (l) => l.durationSec ?? l.text.split(/\s+/).filter(Boolean).length / WPS + 0.2;
const shotTimes = [];
{
  let t = 0;
  for (const s of ep.shots) {
    if (ep.take) {
      shotTimes.push(+(s.start / FPS).toFixed(3));
      continue;
    }
    let cur = Math.round(LEAD * FPS);
    const ls = s.lines ?? [];
    for (const [j, l] of ls.entries()) cur += (j ? Math.max(0, Math.round(((l.pause ?? 0) - GAP) * FPS)) : 0) + Math.max(1, Math.round(lineSec(l) * FPS)) + Math.round(GAP * FPS);
    const need = ls.length ? cur - Math.round(GAP * FPS) + Math.round(TAIL * FPS) : Math.round(2 * FPS);
    const frames = Math.max(need, Math.round((s.seconds ?? 0) * FPS));
    shotTimes.push(+(t / FPS).toFixed(3));
    t += frames;
  }
}
if (voiceOnly) {
  ep.music = "none";
  ep.shots.forEach((s) => delete s.sfx);
}
if (timingOnly) {
  const file = path.join(outDir, `${ep.id}.timed.json`);
  writeFileSync(file, JSON.stringify({ ...ep, shotTimes }, null, 1));
  console.log(JSON.stringify({ ok: true, id: ep.id, files: [path.relative(process.cwd(), file)], shotTimes, warnings }));
  process.exit(0);
}
const mid = ep.midpoint_shot;
if (mid != null && !(Number.isInteger(mid) && mid > 0 && mid < ep.shots.length)) {
  warnings.push(`midpoint_shot must be a shot index between 1 and ${ep.shots.length - 1}; no Part 1 / Part 2 split made`);
}
const splitAt = Number.isInteger(mid) && mid > 0 && mid < ep.shots.length ? shotTimes[mid] : null;

// ---- Loudness: measure, correct, then measure again. Video is copied, not re-encoded.
const TARGET = -17, PEAK = -1.5;
const measure = (file) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af", `loudnorm=I=${TARGET}:TP=${PEAK}:LRA=11:print_format=json`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
  try {
    return JSON.parse(r.stderr.slice(r.stderr.lastIndexOf("{"), r.stderr.lastIndexOf("}") + 1));
  } catch {
    return null;
  }
};
const loudness = {};
/** Two pass loudnorm. If the peak limit held it off target, a gain plus limiter pass closes the gap. */
const normalize = (input, output) => {
  const m = measure(input);
  const I = Number(m?.input_i);
  if (!Number.isFinite(I) || I < -60) {
    warnings.push(`${path.basename(output)}: audio is silent, loudness not changed`);
    return spawnSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-c", "copy", output], { stdio: ["ignore", "ignore", process.stderr] }).status === 0;
  }
  const enc = ["-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", output];
  const run = (af) => spawnSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-af", af, ...enc], { stdio: ["ignore", "ignore", process.stderr] }).status === 0;
  if (!run(`loudnorm=I=${TARGET}:TP=${PEAK}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`)) return false;
  let got = Number(measure(output)?.input_i);
  let gain = TARGET - I;
  for (let i = 0; i < 3 && Math.abs(got - TARGET) > 0.5; i++) {
    if (i) gain += TARGET - got;
    if (!run(`volume=${gain.toFixed(2)}dB,alimiter=limit=${(10 ** (PEAK / 20)).toFixed(4)}:level=disabled:attack=2:release=60`)) return false;
    got = Number(measure(output)?.input_i);
  }
  loudness[path.basename(output)] = got;
  if (Math.abs(got - TARGET) > 1) warnings.push(`${path.basename(output)} is ${got} LUFS, target ${TARGET}`);
  return true;
};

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
    execFileSync("npx", ["remotion", "render", "src/index.ts", "Episode", raw, `--props=${propsFile}`, `--concurrency=${process.env.CONCURRENCY ?? 4}`, ...(process.env.SCALE ? [`--scale=${process.env.SCALE}`] : []), ...browser], { cwd: root, stdio: ["ignore", process.stderr, process.stderr] });
  } catch (e) {
    fail(`render failed for ${f}: ${e.message}`);
  }
  const hasAudio = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", raw], { encoding: "utf8" }).stdout.trim() !== "";
  const okAudio = hasAudio ? normalize(raw, final) : spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-c", "copy", final], { stdio: ["ignore", "ignore", process.stderr] }).status === 0;
  if (!okAudio) fail(`ffmpeg loudness pass failed for ${f}`);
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
console.log(JSON.stringify({ ok: true, id: ep.id, files, durationSec, shotTimes, splitAt, loudness, warnings }));
