"""Notes and patterns every score shares. A score file has score(S, at, END): it adds notes, then says where the music goes silent."""
import random
PIZZ, TREM, CELLO, BASS, BSN, PIANO, BOX, TIMP, STR, TAIKO, WOOD, CEL, SPICC = 45, 44, 42, 43, 70, 0, 10, 47, 48, 116, 115, 8, 48
notes = []; R = random.Random(4)
def add(prog, key, t, d, v, pan=64): notes.append((prog, key, max(0, t + R.uniform(-.004, .004)), d, int(max(1, min(127, v + R.randint(-4, 4)))), pan))
hushes = []
def hush(a, b, to=0.0, down=.05, up=.02): hushes.append((a, b, to, down, up))     # planned holes: the joke or the shock lands in silence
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
