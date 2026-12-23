/**
 * Adds the script's pauses to a recording, so the sound file alone has them too (a video gets them from render-episode).
 *
 *   node scripts/pause-take.mjs <episode.json> <take.wav> <out.wav> [words.json]
 *
 * Only silence is added, between words. The voice itself is not changed. The take must be a 16 bit WAV.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { hearWords, quietFinder, readWav, timeTake } from "./take.mjs";

const [script, take, out, words] = process.argv.slice(2);
if (!out) {
  console.error("usage: node scripts/pause-take.mjs <episode.json> <take.wav> <out.wav> [words.json]");
  process.exit(1);
}
const FPS = 30;
const wav = readWav(take);
const { channels, rate, block, total, data } = wav;

const ep = JSON.parse(readFileSync(script, "utf8"));
const heard = words ? JSON.parse(readFileSync(words, "utf8")) : hearWords(path.resolve(take), "out/.whisper");
const { pieces, matched } = timeTake(ep, heard, total / rate, FPS, quietFinder(wav));
if (matched < 0.8) throw new Error(`the take does not match the script: only ${Math.round(matched * 100)}% of the words are the same`);

const sample = (frames) => Math.round((frames / FPS) * rate);
const last = pieces.at(-1);
const sound = Buffer.alloc((sample(last.start) + total - sample(last.from)) * block);
const fade = Math.round(rate * 0.008); // a very short fade at each cut, so it never clicks
pieces.forEach((p, i) => {
  const from = sample(p.from), to = p === last ? total : Math.min(total, sample(p.from + p.frames)), start = sample(p.start);
  for (let n = from; n < to; n++) {
    const gain = Math.min(1, i ? (n - from) / fade : 1, p === last ? 1 : (to - n) / fade);
    for (let c = 0; c < channels; c++) sound.writeInt16LE(Math.round(data.readInt16LE(n * block + c * 2) * gain), (start + n - from) * block + c * 2);
  }
});
const head = Buffer.alloc(44);
head.write("RIFF", 0, "latin1"); head.writeUInt32LE(36 + sound.length, 4); head.write("WAVEfmt ", 8, "latin1"); head.writeUInt32LE(16, 16);
head.writeUInt16LE(1, 20); head.writeUInt16LE(channels, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * block, 28);
head.writeUInt16LE(block, 32); head.writeUInt16LE(16, 34); head.write("data", 36, "latin1"); head.writeUInt32LE(sound.length, 40);
writeFileSync(out, Buffer.concat([head, sound]));
console.log(JSON.stringify({ ok: true, out, before: +(total / rate).toFixed(2), after: +(sound.length / block / rate).toFixed(2), pausesAdded: pieces.length - 1 }));
