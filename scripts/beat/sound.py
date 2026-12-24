"""Voice + effects + music, all from the same times as the picture.
python3 sound.py Opening dir [voice file]    dir holds shots.json, words.json, cuts.json (layout.ts) -> mix.wav, voice.wav, effects.wav, music.wav, props.json"""
import importlib, json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf, mido, pyloudnorm
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fx
from scores import kit
SR = 48000; SF2 = os.environ.get("SF2", "/usr/share/sounds/sf2/FluidR3_GM.sf2")
name, out = sys.argv[1:3]; shots, words, cuts = (json.load(open(f"{out}/{k}.json")) for k in ("shots", "words", "cuts"))
END = shots[-1]["to"]; N = int(END * SR); S = {s["id"]: s for s in shots}; db = lambda x: 10 ** (x / 20)
clean = lambda w: "".join(c for c in w.lower() if c.isalnum() or c == "'")
def at(shot, word, n=1): return [w["start"] for w in S[shot]["words"] if clean(w["text"]) == word][n - 1]
# ---------- effects
fxs = np.zeros((N, 2)); lib = {}; heard = []
for s in shots:
    for c in s["cues"]:
        x = lib.setdefault(c["sound"], getattr(fx, c["sound"])()); a = int(c["t"] * SR); p = (c["pan"] + 1) * np.pi / 4
        x = x[:N - a]
        if c["sound"] in ("wind", "grind", "hum_up", "lowpad", "stampede"):     # beds end with their picture, not whenever they like
            n = min(len(x), int((s["to"] - c["t"] + .08) * SR)); x = x[:n].copy(); m = min(n, int(.09 * SR)); x[-m:] *= np.linspace(1, 0, m)
        fxs[a:a + len(x)] += np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.41 * db(c["gain"] - 9); heard.append((c["t"], c["sound"]))
# ---------- music
importlib.import_module("scores." + name).score(S, at, END)
mid = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mid.tracks.append(tr); ev = []; chs = {}
for p, k, t, d, v, pan in kit.notes:
    c = chs.setdefault(p, [x for x in range(16) if x != 9][len(chs)]); ev += [(int(t * 960), 1, k, v, c, pan), (int((t + max(.05, d)) * 960), 0, k, 0, c, pan)]
for p, c in chs.items(): tr.append(mido.Message("program_change", program=p, channel=c)); tr.append(mido.Message("control_change", control=91, value=64, channel=c))
last = 0
for t, on, k, v, c, pan in sorted(ev): tr.append(mido.Message("note_on" if on else "note_off", note=k, velocity=v, channel=c, time=t - last)); last = t
with tempfile.TemporaryDirectory() as d:
    mid.save(d + "/a.mid"); subprocess.run(["fluidsynth", "-ni", "-q", "-r", str(SR), "-g", "0.6", "-F", d + "/a.wav", SF2, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); mus = sf.read(d + "/a.wav", always_2d=True)[0]
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
g = np.ones(N)
for a, b, to, down, up in kit.hushes:
    i, j, dn, u = int(max(0, a) * SR), int(b * SR), int(down * SR), int(up * SR); g[i:i + dn] *= np.linspace(1, to, dn)[:max(0, N - i)]; g[i + dn:j] *= to; g[j:j + u] *= np.linspace(to, 1, u)[:max(0, N - j)]
mus *= g[:, None]
# ---------- voice
meter = pyloudnorm.Meter(SR); vo = np.zeros(N); talk = np.zeros(N)
for w in words: talk[int(w["start"] * SR):int(w["end"] * SR)] = 1
if len(sys.argv) > 3:
    raw = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[3], "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    for c in reversed(cuts): i = int(c["at"] * SR); raw = np.concatenate([raw[:i], np.zeros(int(c["add"] * SR)), raw[i:]])     # the held pauses
    raw = raw[:N]
    vo[:len(raw)] = raw; vo *= db(-16 - meter.integrated_loudness(vo))
from scipy.ndimage import uniform_filter1d
near = uniform_filter1d((uniform_filter1d(talk, int(.5 * SR)) > .02).astype(float), int(.25 * SR))
mus *= db(-26 - meter.integrated_loudness(mus)); mus *= db(4 * (1 - near) - 1.5 * near)[:, None]
fxs *= db(-3.5 * near)[:, None]
if vo.any():                                                                 # an effect may match the voice for an instant, never bury a word: it dips up to 14 dB under him
    lev = lambda x, s: np.sqrt(uniform_filter1d(x ** 2, int(s * SR)) + 1e-12); v, f = lev(vo, .2), lev(fxs.mean(1), .05)
    want = np.where(v > db(-34), np.clip(v * db(-8) / f, db(-14), 1), 1); fxs *= uniform_filter1d(want, int(.05 * SR))[:, None]
mix = vo[:, None] + mus + fxs; mix *= db(-14 - meter.integrated_loudness(mix))
for n, x in (("voice", vo), ("effects", fxs), ("music", mus), ("raw", mix)): sf.write(f"{out}/{n}.wav", x, SR, subtype="FLOAT")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}/raw.wav", "-af", "aresample=192000,alimiter=limit=0.86:level=false:attack=2:release=60,aresample=48000", "-c:a", "pcm_s16le", f"{out}/mix.wav"], check=True)
fr = SR // 30; e = np.array([np.sqrt((vo[i * fr:(i + 1) * fr] ** 2).mean() + 1e-12) for i in range(N // fr)]); p = dict(words=words); p.update(env=[round(float(min(1, x)), 2) for x in e / (np.percentile(e, 92) + 1e-9)]) if vo.any() else None; json.dump(p, open(f"{out}/props.json", "w"))
# ---------- checks
fin = sf.read(f"{out}/mix.wav")[0]; print("mix %.1f LUFS, peak %.1f dB, %.1f s, %d sounds" % (meter.integrated_loudness(fin), 20 * np.log10(abs(fin).max()), END, len(heard)))
if vo.any():
    m = talk > .5; r = lambda x: 20 * np.log10(np.sqrt((x[m] ** 2).mean()) + 1e-9); print("while he talks: voice %.1f, music %.1f, effects %.1f dB" % (r(vo), r(mus.mean(1)), r(fxs.mean(1))))
    for w in words:
        a, b = int(w["start"] * SR), int(w["end"] * SR); d = 10 * np.log10((vo[a:b] ** 2).mean() + 1e-9) - 10 * np.log10(((mus + fxs)[a:b].mean(1) ** 2).mean() + 1e-9)
        if d < 5: print("  word may be hard to hear: %s at %.1f s (voice only %.1f dB over the rest)" % (w["text"], w["start"], d))
