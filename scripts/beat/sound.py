"""Voice + effects + music for the opening, all from the same times as the picture.
python3 sound.py shots.json words.json out_dir [voice file]    -> mix.wav, voice.wav, effects.wav, music.wav, env.json"""
import json, os, subprocess, sys, tempfile, random
import numpy as np, soundfile as sf, mido, pyloudnorm
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fx
SR = 48000; SF2 = os.environ.get("SF2", "/usr/share/sounds/sf2/FluidR3_GM.sf2")
shots, words, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3]; os.makedirs(out, exist_ok=True)
END = shots[-1]["to"]; N = int(END * SR); S = {s["id"]: s for s in shots}; db = lambda x: 10 ** (x / 20)
clean = lambda w: "".join(c for c in w.lower() if c.isalnum() or c == "'")
def at(shot, word): return next(w["start"] for w in S[shot]["words"] if clean(w["text"]) == word)
# ---------- effects
fxs = np.zeros((N, 2)); lib = {}; heard = []
for s in shots:
    for c in s["cues"]:
        x = lib.setdefault(c["sound"], getattr(fx, c["sound"])()); a = int(c["t"] * SR); p = (c["pan"] + 1) * np.pi / 4
        x = x[:N - a]
        if c["sound"] in ("wind", "grind", "hum_up", "lowpad", "stampede"):     # beds end with their picture, not whenever they like
            n = min(len(x), int((s["to"] - c["t"] + .08) * SR)); x = x[:n].copy(); m = min(n, int(.09 * SR)); x[-m:] *= np.linspace(1, 0, m)
        fxs[a:a + len(x)] += np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.41 * db(c["gain"] - 9); heard.append((c["t"], c["sound"]))
# ---------- music: one D minor tune from start to end. Every section holds a whole number of beats, so each cut lands on a beat.
PIZZ, TREM, CELLO, BASS, BSN, PIANO, BOX, TIMP, STR, TAIKO, WOOD, CEL, SPICC = 45, 44, 42, 43, 70, 0, 10, 47, 48, 116, 115, 8, 48
notes = []; R = random.Random(4)
def add(prog, key, t, d, v, pan=64): notes.append((prog, key, max(0, t + R.uniform(-.004, .004)), d, int(max(1, min(127, v + R.randint(-4, 4)))), pan))
def grid(a, b, bpm=150): n = max(1, round((b - a) * bpm / 60)); return n, (b - a) / n
OST = [38, 50, 45, 50, 41, 50, 45, 50, 38, 50, 46, 50, 41, 50, 45, 49]     # racing pattern
TUNE = [62, 65, 64, 61]                                                     # Milo's four notes: D F E C sharp
def race(a, b, v0, v1, tune=True):
    n, q = grid(a, b)
    for i in range(n * 2):
        k = i / (n * 2); v = v0 + (v1 - v0) * k; t = a + i * q / 2
        add(CELLO, OST[i % 16] + 12, t, q * .42, v if i % 4 else v + 14, 46); add(PIZZ, OST[i % 16] + 24, t, q * .3, v - 22, 84)
        if i % 8 in (0, 3, 6): add(TAIKO, 45, t, .4, v, 64)
        if i % 8 == 0: add(BASS, OST[i % 16], t, q * 3.6, v, 64); add(STR, 50, t, q * 4, v - 20, 40)
    if tune:
        for i in range(0, n - 1, 2): add(TREM, TUNE[(i // 2) % 4] + 12, a + i * q, q * 1.9, v0 + 8, 78)
def sneak(a, b, bsn, v=74):
    n, q = grid(a, b, 118); root = [38, 38, 43, 45]
    for i in range(n):
        r = root[(i // 4) % 4]; t = a + i * q
        add(PIZZ, r + (7 if i % 4 == 2 else 0) if i % 2 == 0 else r + 15, t, q * .4, v if i % 2 == 0 else v - 24, 52 if i % 2 == 0 else 80)
        if i % 4 == 3: add(WOOD, 76, t + q / 2, .1, 40, 92)
        if bsn: add(BSN, TUNE[i % 4] - 12 + (5 if (i // 4) % 4 == 2 else 0), t, q * .35, v - 4, 66); add(BSN, TUNE[i % 4] - 12, t + q * .5, q * .3, v - 14, 66) if i % 4 == 1 else None
def stab(t, keys=(26, 38, 45, 50), v=108): [add(p, k, t, .5, v, 64) for k in keys for p in (CELLO,)]; add(TIMP, 38, t, .8, v); add(TAIKO, 40, t, .8, v)
f, m = S["fall"], S["maw"]
race(0, S["hand"]["from"], 82, 92)                                          # racing from the first frame
add(PIZZ, 38, at("hand", "me") + .02, .4, 84)                               # the music stops for him: one lonely note
race(S["tag"]["from"], at("maw", "mouth"), 78, 108); stab(at("maw", "mouth"), v=122)
for i, k in enumerate((62, 65, 69, 74)): add(TREM, k, S["scream"]["from"], S["scream"]["to"] - S["scream"]["from"], 62 - 4 * i, 40 + 16 * i)
add(BASS, 34, S["scream"]["from"], S["scream"]["to"] - S["scream"]["from"], 66); add(TREM, 77, at("scream", "june"), S["scream"]["to"] - at("scream", "june"), 70)
L0, L1 = S["lunch"]["from"], at("blank", "who"); n, q = grid(L0, L1, 104)                    # his tune again, in major, on a piano
for i in range(n * 2): add(PIANO, [41, 48, 53, 57, 38, 45, 53, 57][i % 8] + 12, L0 + i * q / 2, q * .9, 46 if i % 4 else 56, 56)
for i in range(n): add(BOX if i % 2 else PIANO, [77, 81, 79, 77, 74, 77, 76, 72][i % 8], L0 + i * q, q * 1.2, 66, 76)
add(STR, 53, L0, L1 - L0, 44); add(STR, 60, L0, L1 - L0, 40)
B1 = S["stone"]["from"]; add(STR, 38, L1, B1 - L1, 52); add(STR, 39, L1 + .1, B1 - L1 - .1, 40); add(BOX, 73, L1 + .28, .8, 52)   # sour
sneak(B1, at("off", "off") - .02, False); [stab(at(a, w), (38, 50, 57, 62), 96) for a, w in (("sword", "sword"), ("shield", "shield"))]
for i, k in enumerate((57, 62, 65, 69)): t0 = at("off", "hand") + i * (at("off", "off") - at("off", "hand")) / 4; add(TREM, k, t0, at("off", "off") - t0, 52 + 9 * i, 40 + 14 * i)
sneak(at("mop", "mop"), S["grin"]["from"], True, 72)
G0, G1 = S["grin"]["from"], S["eye"]["from"]
for i, k in enumerate((41, 53, 60, 69)): add(STR, k, G0, G1 - G0, 50, 40 + 16 * i)
n, q = grid(G0, G1, 104); [add(PIANO, (77, 81, 79, 77, 84)[i % 5], G0 + i * q, q, 62, 74) for i in range(n)]
E0, E1 = G1, at("eye", "eye"); n, q = grid(E0, E1, 118); [add(PIZZ, (38, 41, 38, 44)[i % 4], E0 + i * q, q * .4, 54 + 26 * i / n) for i in range(n)]; add(TREM, 62, E0, E1 - E0, 40); add(TREM, 63, (E0 + E1) / 2, (E1 - E0) / 2, 52); stab(E1, v=118)
race(S["run"]["from"], at("collar", "grabbed"), 86, 106); stab(at("collar", "grabbed"), v=114)
K0, K1 = at("collar", "grabbed") + .5, S["letgo"]["cues"][0]["t"]
add(BASS, 26, K0, K1 - K0, 60); add(STR, 38, K0, K1 - K0, 46); add(TREM, 74, S["sorry"]["from"], K1 - S["sorry"]["from"], 30, 84); add(TREM, 75, S["letgo"]["from"], K1 - S["letgo"]["from"], 38, 44)
n, q = grid(K0, K1, 66); [(add(TIMP, 38, K0 + i * q, .3, 58 + 22 * i / n), add(TIMP, 38, K0 + i * q + .17, .3, 44 + 20 * i / n)) for i in range(n)]
race(K1 + .08, END, 74, 82)                                                  # runs straight into the first bar when it loops
mid = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mid.tracks.append(tr); ev = []; chs = {}
for p, k, t, d, v, pan in notes:
    c = chs.setdefault(p, [x for x in range(16) if x != 9][len(chs)]); ev += [(int(t * 960), 1, k, v, c, pan), (int((t + max(.05, d)) * 960), 0, k, 0, c, pan)]
for p, c in chs.items(): tr.append(mido.Message("program_change", program=p, channel=c)); tr.append(mido.Message("control_change", control=91, value=64, channel=c))
last = 0
for t, on, k, v, c, pan in sorted(ev): tr.append(mido.Message("note_on" if on else "note_off", note=k, velocity=v, channel=c, time=t - last)); last = t
with tempfile.TemporaryDirectory() as d:
    mid.save(d + "/a.mid"); subprocess.run(["fluidsynth", "-ni", "-q", "-r", str(SR), "-g", "0.6", "-F", d + "/a.wav", SF2, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); mus = sf.read(d + "/a.wav", always_2d=True)[0]
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
g = np.ones(N)
def hush(a, b, to=0.0, down=.05, up=.02):                                    # planned holes: the joke or the shock lands in silence
    i, j, dn, u = int(a * SR), int(b * SR), int(down * SR), int(up * SR); g[i:i + dn] *= np.linspace(1, to, dn); g[i + dn:j] *= to; g[j:j + u] *= np.linspace(to, 1, u)[:max(0, N - j)]
hush(S["hand"]["from"], at("hand", "me") - .02); hush(at("maw", "mouth") + .55, S["scream"]["from"] + .02, .15, .2); hush(at("off", "off"), at("mop", "mop") - .02, 0, .03); hush(at("eye", "eye") + .5, S["run"]["from"], .2, .2); hush(K1, K1 + .1, 0, .02)
mus *= g[:, None]
# ---------- voice
meter = pyloudnorm.Meter(SR); vo = np.zeros(N); talk = np.zeros(N)
for w in words: talk[int(w["start"] * SR):int(w["end"] * SR)] = 1
if len(sys.argv) > 4:
    raw = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[4], "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)[:N]
    vo[:len(raw)] = raw; vo *= db(-16 - meter.integrated_loudness(vo))
from scipy.ndimage import uniform_filter1d
near = uniform_filter1d((uniform_filter1d(talk, int(.5 * SR)) > .02).astype(float), int(.25 * SR))
mus *= db(-26 - meter.integrated_loudness(mus)); mus *= db(4 * (1 - near) - 1.5 * near)[:, None]
fxs *= db(-3.5 * near)[:, None]
mix = vo[:, None] + mus + fxs; mix *= db(-14 - meter.integrated_loudness(mix))
for n, x in (("voice", vo), ("effects", fxs), ("music", mus), ("raw", mix)): sf.write(f"{out}/{n}.wav", x, SR, subtype="FLOAT")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}/raw.wav", "-af", "aresample=192000,alimiter=limit=0.86:level=false:attack=2:release=60,aresample=48000", "-c:a", "pcm_s16le", f"{out}/mix.wav"], check=True)
fr = SR // 30; e = np.array([np.sqrt((vo[i * fr:(i + 1) * fr] ** 2).mean() + 1e-12) for i in range(N // fr)]); json.dump([round(float(min(1, x)), 2) for x in e / (np.percentile(e, 92) + 1e-9)], open(f"{out}/env.json", "w"))
# ---------- checks
fin = sf.read(f"{out}/mix.wav")[0]; print("mix %.1f LUFS, peak %.1f dB, %.1f s, %d sounds" % (meter.integrated_loudness(fin), 20 * np.log10(abs(fin).max()), END, len(heard)))
if vo.any():
    m = talk > .5; r = lambda x: 20 * np.log10(np.sqrt((x[m] ** 2).mean()) + 1e-9); print("while he talks: voice %.1f, music %.1f, effects %.1f dB" % (r(vo), r(mus.mean(1)), r(fxs.mean(1))))
    for w in words:
        a, b = int(w["start"] * SR), int(w["end"] * SR); d = 10 * np.log10((vo[a:b] ** 2).mean() + 1e-9) - 10 * np.log10(((mus + fxs)[a:b].mean(1) ** 2).mean() + 1e-9)
        if d < 5: print("  word may be hard to hear: %s at %.1f s (voice only %.1f dB over the rest)" % (w["text"], w["start"], d))
