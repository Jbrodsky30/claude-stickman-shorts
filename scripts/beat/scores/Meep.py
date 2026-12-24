"""Reel 4: a sneaky pizzicato for the hiding, one small warm tune for the baby (F A C D), and silence where the jokes and the fright land."""
from .kit import *
WARM = [65, 69, 72, 74, 72, 69, 67, 65]
def lull(a, b, bpm=92, v=58):                                               # the baby's tune: music box over a soft piano
    n, q = grid(a, b, bpm)
    for i in range(n * 2): add(PIANO, [41, 48, 53, 57, 46, 53, 58, 62][i % 8] + 12, a + i * q / 2, q * .9, v - 14 if i % 4 else v - 4, 54)
    for i in range(n): add(BOX, WARM[i % 8] + 12, a + i * q, q * 1.3, v + 6, 76)
    add(STR, 53, a, b - a, 40); add(STR, 60, a, b - a, 36)
def dread(a, b, v=52, key=38): add(BASS, key - 12, a, b - a, v + 8); add(STR, key, a, b - a, v - 4); add(TREM, key + 25, a, b - a, v - 18, 84)
def pulse(a, b, bpm=70, v=60):
    n, q = grid(a, b, bpm); [(add(TIMP, 38, a + i * q, .3, v + 18 * i / n), add(TIMP, 38, a + i * q + .18, .3, v - 14 + 18 * i / n)) for i in range(n)]
def score(S, at, END):
    f = lambda k: S[k]["from"]
    race(0, f("clean"), 78, 88); sneak(f("clean"), at("crying", "crying") - .1, False)
    lull(f("shoe"), f("poster")); sneak(f("poster"), f("belt"), False); dread(f("belt"), f("bucket") - .1)
    sneak(f("bucket"), at("bucket", "bucket"), True); sneak(at("ate", "ate") + .5, at("burp", "burped"), True)
    lull(f("leg"), f("boots")); sneak(f("boots"), at("hat", "hat"), True, 80); sneak(f("shirt"), at("kane", "captain"), True, 84); stab(at("kane", "captain"), (38, 45, 50), 84)
    n, q = grid(f("weight"), at("soup", "soup"), 100); [add(PIZZ, (38, 45, 41, 45)[i % 4], f("weight") + i * q, q * .4, 58) for i in range(n)]
    sneak(at("leave", "left"), f("hungry"), True); sneak(f("hungry"), f("dinner"), True, 82); stab(at("dinner", "cow"), (41, 48, 53), 84)
    lull(f("lap"), at("found", "found") - .3); stab(at("found", "found") - .05, v=112); dread(at("found", "found") + .2, f("woke"), 56); pulse(f("twelve"), f("woke"), 76)
    a, b = f("woke"), at("roar", "opened"); add(BASS, 34, a, b - a, 54); [add(TREM, k, a + i * (b - a) / 5, b - a - i * (b - a) / 5, 42 + 5 * i, 40 + 14 * i) for i, k in enumerate((58, 62, 65, 69))]
    a, b = at("roar", "opened"), at("meep", "meep") - .02; race(a, b, 74, 116, False); [add(TREM, k, a + i * (b - a) / 6, b - a - i * (b - a) / 6, 56 + 8 * i, 40 + 14 * i) for i, k in enumerate((50, 57, 62, 65, 69, 74))]
    lull(f("hand"), at("back", "outside"), 84, 62)
    dread(at("windows", "broke"), f("wag"), 58); pulse(f("notlaugh"), f("wag"), 62)
    n, q = grid(f("wag"), at("pull", "standing"), 92); [add(BOX, WARM[i % 8] + 12, f("wag") + i * q, q * 1.3, 58, 76) for i in range(n)]
    a, b = at("pull", "standing"), at("pull", "it") + .75; dread(a, b, 62); [add(TREM, k, a + i * (b - a) / 5, b - a - i * (b - a) / 5, 50 + 8 * i, 40 + 14 * i) for i, k in enumerate((50, 57, 62, 68))]
    stab(b, v=120)
    hush(at("meep", "meep") - .02, f("laugh"), 0, .02); hush(at("back", "roared") - .25, f("windows"), 0, .08); hush(at("look", "time") + .2, f("leave"), 0, .1); hush(b + .6, END, 0, .4)
