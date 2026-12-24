"""Sound effects for Part 1, all made from maths (no recordings), so nobody else can own them."""
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000
rng = np.random.default_rng(3)
def T(d): return np.arange(int(d * SR)) / SR
def flt(x, kind, hz, o=2): return sosfilt(butter(o, hz, kind, fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def sweep(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)          # f = pitch at every sample
def hit(d, a=.002, r=.1): t = T(d); return np.minimum(t / a, 1) * np.exp(-t / r)
def norm(x, pk=.8):
    x = np.asarray(x, float); n = min(240, len(x) // 4); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x * pk / (abs(x).max() + 1e-9)
def put(d, parts):
    o = np.zeros(int(d * SR))
    for at, x in parts:
        i = max(0, int(at * SR)); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x
    return o
def room(x, d=1.2, wet=.35, dark=2500):                               # small echo so it sits in a stone cave
    ir = noise(d) * np.exp(-T(d) / (d / 5)); ir = flt(ir, "low", dark); ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + len(ir); w = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    return norm(np.pad(x, (0, len(ir))) + wet * w)
def shove():
    t = T(.35); w = flt(noise(.35), "band", [200, 1800]) * np.sin(np.pi * t / .35) ** 2
    return norm(put(.8, [(0, w * .5), (.22, sweep(90 * np.exp(-T(.5) / .15) + 45) * hit(.5, r=.13) * 1.6), (.22, flt(noise(.1), "low", 1500) * hit(.1, r=.02))]))
def falling():
    t = T(2.4); w = flt(noise(2.4), "band", [250, 1100]) + .5 * flt(noise(2.4), "band", [900, 2600]); e = np.minimum(t / .5, 1) * np.exp(-t / 1.3)
    return norm(w * e * (1 + .3 * np.sin(2 * np.pi * 5 * t)), .6)
def land(): return room(put(.8, [(0, sweep(70 * np.exp(-T(.6) / .1) + 40) * hit(.6, r=.12)), (0, .4 * flt(noise(.3), "low", 900) * hit(.3, r=.05)), (.16, .2 * flt(noise(.4), "band", [800, 4000]) * hit(.4, r=.1))]), .9, .3)
def gate_slam():
    metal = sum(np.sin(2 * np.pi * f * T(1.6)) * np.exp(-T(1.6) / r) * a for f, r, a in ((143, .5, 1), (227, .4, .7), (391, .3, .5), (612, .22, .35), (1033, .12, .25)))
    return room(put(2, [(0, metal), (0, 1.8 * sweep(60 * np.exp(-T(.8) / .2) + 38) * hit(.8, r=.25)), (0, .8 * flt(noise(.3), "low", 3000) * hit(.3, r=.04))]), 2, .5)
def gate_open(): t = T(1.6); return room(flt(sweep(110 + 40 * t + 6 * np.sin(2 * np.pi * 9 * t)) ** 5 + .3 * noise(1.6), "band", [150, 1600]) * np.minimum(t / .2, 1) * np.minimum((1.6 - t) / .3, 1), 1.4, .6)
def lamp_off(): return room(put(.5, [(0, flt(noise(.03), "high", 1500) * hit(.03, r=.006)), (.01, .5 * sweep(1200 * np.exp(-T(.35) / .08) + 90) * hit(.35, r=.08))]), .9, .4)
def light_off(): return room(put(.4, [(0, sum(np.sin(2 * np.pi * f * T(.3)) for f in (120, 240, 360)) * .2 * hit(.3, r=.05)), (0, flt(noise(.05), "band", [600, 3000]) * hit(.05, r=.012)), (0, .9 * np.sin(2 * np.pi * 70 * T(.3)) * hit(.3, r=.07))]), .9, .4)
def monster_breath():
    d = 3.2; t = T(d); e = np.sin(np.pi * np.clip(t / 1.3, 0, 1)) ** 1.5 + .8 * np.sin(np.pi * np.clip((t - 1.6) / 1.6, 0, 1)) ** 1.5
    gr = 1 + .8 * np.sign(np.sin(2 * np.pi * 27 * t)) * np.exp(-((t % (1 / 27)) * 60))
    return room((flt(noise(d), "band", [70, 420]) * gr + .6 * sweep(48 + 6 * np.sin(2 * np.pi * .5 * t))) * e, 1.5, .4, 900)
def monster_roar():
    d = 1.9; t = T(d); f = 150 * np.exp(-t / 1.4) * (1 + .12 * np.sin(2 * np.pi * 23 * t) + .05 * np.sin(2 * np.pi * 61 * t))
    v = np.tanh(3 * (sweep(f) + .6 * sweep(f * 1.51) + .5 * sweep(f * 3.02))); return room(flt(v + .5 * noise(d), "band", [90, 2200]) * np.minimum(t / .06, 1) * np.exp(-t / .8), 1.8, .5)
def claw_scrape():
    d = 1.4; t = T(d); g = flt(noise(d), "band", [1200, 5200]) * (.4 + .6 * np.abs(np.sin(2 * np.pi * (7 + 5 * t) * t)) ** 6)
    return room((g + .5 * flt(noise(d), "band", [120, 500])) * np.sin(np.pi * t / d) ** .7, 1.4, .4)
def claw_smash(): return room(put(1.6, [(0, 1.5 * sweep(80 * np.exp(-T(.7) / .12) + 36) * hit(.7, r=.2))] + [(rng.uniform(0, .8), rng.uniform(.1, .5) * flt(noise(.08), "band", [300, 3500]) * hit(.08, r=.015)) for _ in range(32)]), 1.4, .4)
def _key(f): return sum(a * np.sin(2 * np.pi * f * m * T(.3)) for m, a in ((1, 1), (1.47, .6), (2.09, .5), (2.93, .3))) * hit(.3, .0005, .05)
def keys_jingle(): return norm(put(.9, [(a, rng.uniform(.3, 1) * _key(rng.uniform(2300, 4600))) for a in np.sort(rng.uniform(0, .6, 13))]), .5)
def key_try(): return norm(put(.35, [(0, flt(noise(.02), "high", 1800) * hit(.02, r=.004)), (.09, .8 * flt(noise(.03), "band", [900, 4000]) * hit(.03, r=.006)), (.1, .3 * _key(2900))]), .5)
def key_snap(): return norm(put(.7, [(0, flt(noise(.03), "high", 1000) * hit(.03, .0004, .005) * 1.4), (0, _key(3300)), (.35, .35 * _key(4100)), (.44, .2 * _key(4100))]), .7)
def crunch():
    p = [(a, rng.uniform(.4, 1) * flt(noise(.05), "band", [500, 5000]) * hit(.05, .0005, .009)) for a in np.concatenate([rng.uniform(0, .12, 12), rng.uniform(.25, .5, 14)])]
    return room(put(1, p + [(0, 1.3 * sweep(110 * np.exp(-T(.3) / .06) + 50) * hit(.3, r=.07)), (.02, .3 * _key(1500))]), .8, .2)
def chew(): return norm(put(1.7, [(b + a, rng.uniform(.2, .9) * flt(noise(.05), "band", [350, 2600]) * hit(.05, .001, .012)) for b in (0, .42, .84, 1.26) for a in rng.uniform(0, .13, 7)]), .5)
def gulp(): return norm(put(.5, [(0, sweep(260 - 150 * np.minimum(T(.14) / .14, 1)) * np.sin(np.pi * T(.14) / .14)), (.17, .8 * sweep(130 + 260 * T(.13) / .13) * np.sin(np.pi * T(.13) / .13))]), .6)
def bleat():
    d = .75; t = T(d); f = 330 * (1 + .05 * np.sin(2 * np.pi * 13 * t)) * (1.06 - .16 * t); s = sum(sweep(f * k) / k ** .7 for k in range(1, 14))
    v = flt(s, "band", [600, 1100]) + .7 * flt(s, "band", [1500, 2400]); return room(v * (.6 + .4 * np.sin(2 * np.pi * 13 * t)) * np.minimum(t / .05, 1) * np.minimum((d - t) / .15, 1), .9, .2)
def snore():
    d = 1.5; t = T(d); return norm(flt(noise(d), "band", [180, 900]) * (.3 + .7 * (np.sin(2 * np.pi * 21 * t) > .2)) * np.sin(np.pi * t / d) ** 2, .4)
def glow():
    d = 2.2; t = T(d); s = sum(np.sin(2 * np.pi * f * t + i) * np.clip((t - i * .18) / .5, 0, 1) for i, f in enumerate((147, 220, 294, 370, 440, 587)))
    return norm(s * np.minimum((d - t) / .25, 1) * (1 + .3 * np.sin(2 * np.pi * 6 * t)) + .2 * flt(noise(d), "high", 5000) * (t / d) ** 2, .5)
def swipe():
    t = T(.5); w = flt(noise(.5), "band", [500, 5000]) * np.sin(np.pi * t / .5) ** 2; ring = sum(np.sin(2 * np.pi * f * T(1.4)) * np.exp(-T(1.4) / .35) for f in (587, 880, 1175, 1760)) * .25
    return room(put(1.8, [(0, w), (.28, ring), (.28, 1.6 * sweep(75 * np.exp(-T(.7) / .15) + 40) * hit(.7, r=.2))]), 1.4, .35)
def noodle(): return norm(put(.9, [(at, sweep(420 * np.exp(-T(.22) / .1) * (1 + .1 * np.sin(2 * np.pi * 18 * T(.22)))) * hit(.22, .005, .07)) for at in (0, .2)]), .5)
def mop_smack(): return norm(put(.6, [(0, flt(noise(.18), "band", [250, 2400]) * hit(.18, .001, .03)), (0, .8 * sweep(170 * np.exp(-T(.2) / .06) + 70) * hit(.2, r=.05)), (.12, .25 * flt(noise(.3), "high", 2500) * hit(.3, .01, .07))]))
def boop(): return norm(sweep(np.where(T(.3) < .14, 392, 523)) * (np.minimum(T(.3) / .01, 1)) * (.55 + .45 * np.cos(2 * np.pi * T(.3) / .14)) * np.exp(-T(.3) / .15), .35)
def plate(): t = T(.6); return norm(.8 * flt(noise(.6), "band", [1500, 4200]) * np.sin(np.pi * t / .6) ** 2 + put(.6, [(.42, sum(np.sin(2 * np.pi * f * T(.18)) for f in (1870, 3110, 4730)) * hit(.18, .0005, .04) * .6)]), .35)
def coins(): return norm(put(1.1, [(a, .7 * _key(f)) for a, f in ((0, 3900), (.28, 4200), (.55, 3700), (.83, 4050))]), .4)
def paper(): return norm(put(.5, [(0, flt(noise(.3), "high", 1800) * hit(.3, .01, .06)), (.12, .9 * flt(noise(.1), "low", 500) * hit(.1, r=.03))]), .45)
def tick(): return norm(put(.12, [(0, flt(noise(.02), "band", [1800, 6000]) * hit(.02, .0003, .004)), (0, .4 * np.sin(2 * np.pi * 2100 * T(.08)) * hit(.08, r=.012))]), .4)
def step(): return norm(put(.2, [(0, flt(noise(.12), "low", 700) * hit(.12, .003, .025)), (.03, .3 * flt(noise(.1), "band", [1200, 3500]) * hit(.1, .003, .02))]), .4)
def steps(n=6, gap=.42): return norm(put(n * gap + .2, [(i * gap + rng.uniform(-.015, .015), rng.uniform(.8, 1) * step()) for i in range(n)]), .4)
def wall_shut(): return room(put(1, [(0, 1.3 * sweep(65 * np.exp(-T(.6) / .15) + 40) * hit(.6, r=.16)), (0, .6 * flt(noise(.2), "low", 1200) * hit(.2, r=.04))]), 1.5, .5, 1500)
def squeak():                                                         # one turn of the bad wheel: "eee-oo"
    d = .42; t = T(d); f = 1500 + 620 * np.sin(np.pi * t / d) ** 2 + 35 * np.sin(2 * np.pi * 31 * t); s = sweep(f) + .5 * sweep(2 * f) + .25 * sweep(3.01 * f)
    lo = .5 * flt(noise(d), "band", [150, 600]); return room((s * (.75 + .25 * np.sin(2 * np.pi * 47 * t)) * np.sin(np.pi * t / d) ** .8 + lo * .4), 1.8, .45, 4000)
def slip(): t = T(.45); return norm(sweep(500 + 1400 * (t / .45) ** 1.5) * np.sin(np.pi * t / .45) + .3 * flt(noise(.45), "band", [800, 3000]) * (t / .45), .4)
def low_boom(): return norm(sweep(55 * np.exp(-T(1.8) / .5) + 32) * hit(1.8, .01, .5), .8)
def _loop(x, n=SR):                                                   # makes a background loop without a click
    f = np.linspace(0, 1, n); y = x[n:].copy(); y[-n:] = y[-n:] * np.sqrt(1 - f) + x[:n] * np.sqrt(f); return y
def amb_cave(): return norm(_loop(flt(noise(13), "band", [50, 260]) * 1.0 + put(13, [(a, .5 * room(sweep(1400 + 500 * T(.05) / .05) * hit(.05, .001, .012), 1.3, .7)) for a in (2.1, 5.7, 7.2, 10.8)])), .5)
def amb_hall(): d = 11; t = T(d); return norm(_loop(sum(np.sin(2 * np.pi * f * t) * a for f, a in ((120, 1), (240, .5), (360, .25), (480, .12))) * (1 + .06 * np.sin(2 * np.pi * .7 * t)) + .5 * flt(noise(d), "band", [80, 500])), .4)
def amb_home(): return norm(_loop(flt(noise(11), "band", [90, 350]) + put(11, [(a, 1.2 * tick()) for a in np.arange(.5, 11, 1.0)])), .4)
SHOTS = [shove, falling, land, gate_slam, gate_open, lamp_off, light_off, monster_breath, monster_roar, claw_scrape, claw_smash, keys_jingle, key_try, key_snap, crunch, chew, gulp, bleat, snore, glow, swipe, noodle, mop_smack, boop, plate, coins, paper, tick, step, steps, wall_shut, squeak, slip, low_boom, amb_cave, amb_hall, amb_home]
