"""Every sound of the voice driven scenes, made from maths (nothing recorded, so nobody else can own them)."""
import numpy as np
from fx_base import SR, T, flt, noise, sweep, hit, norm, put, room, rng, _key, monster_roar, claw_smash, step as _step, wall_shut
sat = lambda x, k=2: np.tanh(k * x)
def bell(fs, d=1.2, r=.35): return sum(a * np.sin(2 * np.pi * f * T(d)) * np.exp(-T(d) / (r * q)) for f, a, q in fs) * np.minimum(T(d) / .002, 1)
def kick(f0=130, f1=42, d=.6, r=.16): return sweep((f0 - f1) * np.exp(-T(d) / .035) + f1) * hit(d, r=r)
def air(d, lo, hi, peak=.4):                                 # noise whose pitch rises then falls: something passing
    t = T(d) / d; e = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6); n = noise(d); mid = np.sqrt(lo * hi)
    return (flt(n, "band", [lo, mid]) * (1 - e * .6) + flt(n, "band", [mid, hi]) * e) * e
def whoosh(): return norm(air(.62, 220, 5200, .45) + .5 * air(.62, 90, 500, .5), .7)
def whoosh_s(): return norm(air(.3, 500, 7000, .5), .55)
def wind(): d = 2.6; t = T(d); return norm(flt(noise(d), "band", [180, 900]) * (1 + .5 * np.sin(2 * np.pi * 1.7 * t)) * np.minimum(t / .15, 1) * np.minimum((d - t) / .7, 1), .5)
def power():                                                 # seven lights popping on, one after the other, going up a chord
    n = [294, 370, 440, 587, 740, 880, 1175]; return room(put(1.6, [(i * .045, bell([(f, 1, 1), (2 * f, .4, .6), (3.01 * f, .2, .3)], 1.1, .3) * .6) for i, f in enumerate(n)] + [(0, .5 * flt(noise(.5), "high", 4500) * hit(.5, .05, .12))]), 1.2, .3, 6000)
def fizzle(): t = T(.55); return norm(put(.9, [(0, sweep(620 * np.exp(-t / .16) + 70) * (np.sin(2 * np.pi * 31 * t) > -.2) * hit(.55, .004, .16)), (.02, .6 * flt(noise(.3), "band", [900, 4500]) * hit(.3, .01, .06)), (.34, .35 * flt(noise(.2), "low", 700) * hit(.2, .02, .04))]), .6)
def flap(): return norm(put(.5, [(a, g * flt(noise(.07), "band", [260, 3800]) * hit(.07, .001, .016)) for a, g in ((0, 1), (.07, .55), (.13, .7), (.2, .35), (.26, .2))] + [(0, .9 * kick(190, 80, .15, .04))]), .8)
def rumble(): t = T(1.5); return norm((flt(noise(1.5), "low", 120) * 2 + sweep(34 + 26 * t)) * (t / 1.5) ** 1.5 * np.minimum((1.5 - t) / .1, 1), .8)
def roar(): return norm(monster_roar() + 0, .95)
def boom(): return norm(sat(put(1.8, [(0, kick(150, 34, 1.6, .42) * 1.3), (0, .5 * flt(noise(.12), "low", 2200) * hit(.12, r=.02)), (.02, .3 * flt(noise(1.4), "low", 260) * hit(1.4, .01, .3))]), 1.8), .95)
def thud(): return norm(put(.7, [(0, kick(140, 52, .4, .09)), (0, .5 * flt(noise(.15), "low", 1300) * hit(.15, r=.03))]), .8)
def pluck(): return room(bell([(587, 1, 1), (1174, .5, .6), (1762, .25, .4)], 1, .3), 1.2, .4, 5000)
def chime(): return room(put(1.5, [(i * .07, bell([(f, 1, 1), (2.76 * f, .3, .4)], 1.1, .3) * .7) for i, f in enumerate((698, 880, 1047, 1397))]), 1.4, .4, 7000)
def bite(): return norm(put(.4, [(a, flt(noise(.05), "band", [700, 5200]) * hit(.05, .0006, .01) * g) for a, g in ((0, 1), (.03, .6), (.07, .7), (.16, .4), (.21, .3))] + [(0, .5 * kick(220, 120, .1, .02))]), .6)
def drain():                                                 # the colour leaving: a chord that sinks and goes dull
    d = 1.5; t = T(d); b = np.exp(-t / .55); s = sum(sweep(f * (.62 + .38 * b)) for f in (698, 880, 1047)); return room(norm(s * np.minimum(t / .02, 1) * np.exp(-t / .5) + 1.2 * sweep(58 * b + 40) * hit(d, .03, .4)), 1.6, .5, 1800)
def step(): return norm(put(.5, [(0, _step()), (.22, _step())]), .5)
def blade():                                                 # a giant blade landing: ring, slam, dust
    r = bell([(311, 1, 1.6), (467, .8, 1.3), (739, .7, 1), (1108, .5, .7), (1867, .4, .5), (2960, .25, .3)], 2, .5); return room(put(2.2, [(0, r), (0, 1.7 * kick(160, 38, 1, .25)), (0, .9 * flt(noise(.2), "low", 3200) * hit(.2, r=.03)), (.05, .25 * flt(noise(1), "band", [300, 2000]) * hit(1, .02, .2))]), 1.6, .3, 5000)
def clonk(): return room(put(1, [(0, bell([(196, 1, .6), (331, .8, .5), (587, .5, .35), (1290, .35, .2)], .9, .22)), (0, 1.2 * kick(210, 70, .3, .07)), (.13, .35 * bell([(210, 1, .5), (349, .7, .4)], .5, .15))]), .7, .22, 4000)
def shield(): return room(put(1.8, [(0, bell([(392, 1, 1.4), (588, .8, 1.2), (784, .6, 1), (1176, .5, .8), (1568, .3, .5)], 1.7, .42)), (0, 1.1 * kick(170, 60, .5, .1)), (0, .4 * air(.35, 600, 8000, .2))]), 1.3, .3, 7000)
def hum_up(): d = 2.4; t = T(d); f = 98 * 2 ** (t / d); return norm(sum(sweep(f * m) / m for m in (1, 2, 3, 4.02)) * (t / d) ** .8 * np.minimum((d - t) / .05, 1) * (1 + .3 * np.sin(2 * np.pi * (5 + 9 * t) * t)), .5)
def powerdown():                                             # the whole building losing power
    d = 1.5; t = T(d); f = 330 * np.exp(-t / .3) + 26; return room(put(1.8, [(0, sat(sum(sweep(f * m) / m for m in (1, 2, 3)) * hit(d, .003, .42))), (0, 1.1 * kick(180, 45, .4, .08)), (0, .6 * flt(noise(.04), "high", 1200) * hit(.04, r=.008)), (.62, .5 * kick(90, 38, .5, .12))]), 1.2, .3, 3000)
def clack(): return room(put(.4, [(0, flt(noise(.04), "band", [700, 5000]) * hit(.04, .0005, .008)), (0, .9 * kick(240, 110, .15, .03)), (.03, .25 * np.sin(2 * np.pi * 120 * T(.35)) * hit(.35, r=.1))]), .6, .25)
def mop(): return norm(put(.7, [(0, bell([(430, 1, .3), (905, .6, .2), (1530, .3, .15)], .3, .16)), (0, 1.1 * flt(noise(.2), "band", [250, 2600]) * hit(.2, .001, .03)), (0, .9 * kick(170, 70, .25, .06)), (.12, .4 * flt(noise(.2), "band", [800, 3500]) * hit(.2, .02, .05))]), .85)
def squish(): return norm(put(1.3, [(k * .285, flt(noise(.26), "band", [250 + 260 * (k % 2), 2300]) * np.sin(np.pi * T(.26) / .26) ** 1.5 * (1 + .8 * np.sin(2 * np.pi * (38 + 9 * k) * T(.26))) * .7) for k in range(4)]), .55)
def camera(): return norm(put(.6, [(0, flt(noise(.03), "high", 1600) * hit(.03, .0004, .006)), (.06, .8 * flt(noise(.04), "high", 1100) * hit(.04, .0004, .009)), (.02, .22 * sweep(5200 + 2600 * T(.5) / .5) * hit(.5, .02, .13))]), .6)
def wipe(): return norm(put(.45, [(0, 1.1 * kick(150, 70, .15, .04)), (.03, flt(noise(.13), "band", [350, 2600]) * np.sin(np.pi * T(.13) / .13)), (.17, .8 * flt(noise(.14), "band", [300, 2000]) * np.sin(np.pi * T(.14) / .14))]), .7)
def cloth(): return norm(put(.6, [(0, .9 * flt(noise(.3), "low", 1500) * hit(.3, .004, .06)), (0, 1.1 * kick(120, 60, .25, .07)), (.05, .4 * flt(noise(.25), "band", [900, 4200]) * hit(.25, .03, .06))]), .8)
def eye():                                                   # wet pop, then a held low growl
    d = 1.6; t = T(d); g = sat(sweep(62 + 5 * np.sin(2 * np.pi * 3 * t)) * (1 + .9 * np.sign(np.sin(2 * np.pi * 23 * t)) * .4), 3); return room(put(1.8, [(0, .9 * sweep(180 + 900 * T(.09) / .09) * hit(.09, .004, .05)), (.05, flt(g, "band", [60, 900]) * np.minimum(t / .1, 1) * np.exp(-t / .6))]), 1.6, .45, 1500)
def grind(): d = 2.6; t = T(d); return room((flt(noise(d), "band", [70, 700]) * (1 + .7 * np.sin(2 * np.pi * 13 * t)) + .5 * sweep(47 + 3 * np.sin(2 * np.pi * 6 * t))) * np.minimum(t / .12, 1) * np.minimum((d - t) / .5, 1), 1.2, .35, 1400)
def stampede(): return norm(put(1.7, [(a, rng.uniform(.5, 1) * (.9 * kick(130, 60, .14, .035) + put(.14, [(0, .5 * flt(noise(.09), "band", [300, 2600]) * hit(.09, .001, .015))]))) for a in np.sort(rng.uniform(0, 1.35, 30))]), .75)
def skid(): t = T(.4); return norm(flt(noise(.4), "band", [900, 4800]) * (1 + .7 * np.sin(2 * np.pi * (60 - 60 * t) * t)) * hit(.4, .01, .12) + .3 * sweep(900 - 900 * t) * hit(.4, .02, .1), .5)
def grab(): return norm(put(.5, [(0, 1.3 * kick(170, 55, .35, .08)), (0, flt(noise(.12), "band", [300, 4200]) * hit(.12, .001, .03)), (.06, .4 * flt(noise(.2), "band", [500, 2500]) * hit(.2, .03, .05))]), .9)
def lowpad(): d = 3.4; t = T(d); return norm(flt(noise(d), "low", 160) * np.minimum(t / .4, 1) * np.minimum((d - t) / .8, 1), .5)
def release(): return norm(put(.3, [(0, flt(noise(.05), "band", [600, 5000]) * hit(.05, .0005, .012)), (0, .7 * kick(260, 120, .12, .03))]), .7)
# ---------- reel 4, the baby monster
def _vox(f, d, a=(700, 1500), n=12): t = T(d); s = sum(sweep(f * k) / k ** .6 for k in range(1, n)); return flt(s, "band", [a[0] * .7, a[0] * 1.4]) + .7 * flt(s, "band", [a[1] * .8, a[1] * 1.3])     # a small throat: buzz through two mouth shapes
def meep(d=.34, k=1): t = T(d); return norm(_vox(k * (620 + 330 * np.sin(np.pi * np.minimum(t / d, 1)) ** 1.3 + 14 * np.sin(2 * np.pi * 19 * t)), d, (900, 2300), 8) * np.minimum(t / .015, 1) * np.minimum((d - t) / .09, 1), .8)
def meep_s(): return meep(.24, 1.13) * .7
def sob(): return room(put(1.5, [(a, g * meep(.26, k)[: int(.26 * SR)]) for a, g, k in ((0, .8, .8), (.34, .6, .86), (.62, .9, .74), (1.0, .4, .7))]), .7, .25, 4000)
def giant():
    d = 2.9; t = T(d); f = 58 * np.exp(-t / 3.5) * (1 + .1 * np.sin(2 * np.pi * 15 * t) + .06 * np.sin(2 * np.pi * 41 * t))
    v = np.tanh(3 * (sweep(f) + .7 * sweep(f * 2.02) + .6 * sweep(f * 3.1) + .4 * sweep(f * 5.3))); return norm(room((flt(v + .6 * noise(d), "band", [38, 1500])) * np.minimum(t / .1, 1) * np.minimum((d - t) / .9, 1), 2.4, .5, 1800), .95)
def giantstep(): return norm(sat(put(1.8, [(0, kick(95, 26, 1.7, .5) * 1.4), (0, .4 * flt(noise(.3), "low", 500) * hit(.3, r=.06))] + [(.08 + a, .16 * flt(noise(.06), "band", [500, 4000]) * hit(.06, .001, .012)) for a in rng.uniform(0, .9, 16)]), 1.6), .95)
def bigstep(): return norm(put(.5, [(0, kick(120, 48, .45, .1)), (0, .3 * flt(noise(.12), "low", 900) * hit(.12, r=.03))]), .8)
def swords(): return room(put(1.3, [(i * .045, (.5 + .1 * i) * flt(noise(.3), "high", 2500) * np.sin(np.pi * T(.3) / .3) ** 2 * .5) for i in range(4)] + [(.16 + i * .05, .35 * bell([(2100 + 330 * i, 1, 1), (3400 + 410 * i, .7, .8), (5200, .3, .5)], .9, .22)) for i in range(4)]), .8, .25, 8000)
def squelch(): return norm(put(.6, [(0, flt(noise(.3), "band", [200, 1500]) * hit(.3, .01, .07) * (1 + .9 * np.sin(2 * np.pi * 30 * T(.3)))), (0, .8 * kick(140, 60, .3, .07)), (.12, .5 * sweep(300 - 500 * T(.2)) * hit(.2, .02, .05))]), .8)
def boing(): t = T(.45); return norm(sweep(240 + 190 * np.exp(-t / .1) + 45 * np.sin(2 * np.pi * 17 * t) * np.exp(-t / .16)) * hit(.45, .003, .12), .6)
def blink(): return norm(put(.3, [(0, sweep(500 + 1500 * T(.06) / .06) * hit(.06, .002, .03)), (.09, .7 * sweep(900 + 900 * T(.05) / .05) * hit(.05, .002, .025))]), .55)
def pop(): return norm(put(.25, [(0, sweep(260 + 1300 * T(.09) / .09) * hit(.09, .001, .05)), (0, .3 * flt(noise(.02), "high", 1500) * hit(.02, r=.004))]), .7)
def chatter(): return norm(put(.6, [(i * .055, (1 - i * .07) * (_key(1500 + 200 * (i % 3))[: int(.05 * SR)] + .7 * flt(noise(.05), "band", [1200, 5000]) * hit(.05, .0004, .006))) for i in range(9)]), .6)
def rattle(): return norm(put(.6, [(a, rng.uniform(.4, 1) * (_key(rng.uniform(900, 1700)) + .4 * flt(noise(.3), "band", [900, 3500]) * hit(.3, .0005, .008))) for a in np.sort(rng.uniform(0, .38, 11))]), .6)
def stamp(): return norm(put(.4, [(0, kick(210, 80, .3, .05)), (0, .6 * flt(noise(.05), "band", [500, 3500]) * hit(.05, .0005, .01))]), .8)
def burp(): t = T(.42); return room(_vox(150 - 60 * t / .42 + 12 * np.sin(2 * np.pi * 27 * t), .42, (480, 1000)) * (1 + .6 * np.sin(2 * np.pi * 34 * t)) * np.minimum(t / .02, 1) * np.minimum((.42 - t) / .1, 1), .6, .2)
def ping(): return room(put(.8, [(0, bell([(2350, 1, 1), (3890, .5, .7)], .5, .14)), (.24, .5 * bell([(2600, 1, 1), (4100, .5, .7)], .4, .1)), (.38, .3 * bell([(2750, 1, 1)], .3, .08))]), .5, .2, 7000)
def march(): return room(put(2.0, [(i * .29, (1 - .02 * i) * (kick(130, 55, .25, .05) + put(.25, [(0, .5 * flt(noise(.08), "band", [300, 2400]) * hit(.08, .001, .014))]))) for i in range(6)]), .8, .25)
def door_open(): return room(put(1, [(0, kick(120, 50, .4, .09)), (0, .7 * flt(noise(.08), "band", [400, 3000]) * hit(.08, .001, .015)), (.03, .5 * sweep(210 + 120 * T(.5) + 25 * np.sin(2 * np.pi * 21 * T(.5))) ** 5 * np.sin(np.pi * T(.5) / .5))]), .9, .3)
def door_shut(): return room(put(.7, [(0, kick(130, 45, .5, .11)), (0, .6 * flt(noise(.06), "band", [300, 2200]) * hit(.06, .001, .012)), (.04, .3 * _key(1300))]), .8, .3)
def gurgle(): t = T(.75); return norm(sum(sweep(f + 60 * np.sin(2 * np.pi * r * t + p)) * (.5 + .5 * np.sin(2 * np.pi * (r * 1.7) * t + p)) ** 3 for f, r, p in ((150, 7, 0), (235, 9, 1), (330, 6, 2))) * np.sin(np.pi * t / .75) ** .6, .6)
def inhale(): d = 1.9; t = T(d); return norm((flt(noise(d), "band", [300, 2600]) + .5 * flt(noise(d), "band", [2000, 6000]) * t / d) * (t / d) ** 1.6 * np.minimum((d - t) / .06, 1), .75)
def laugh():                                                 # twelve throats, each its own pitch and pace, none in step
    p = []
    for i in range(12):
        f, g, s = rng.uniform(105, 210), rng.uniform(.13, .19), rng.uniform(0, .22)
        for k in range(int(rng.integers(7, 12))): t = T(.12); p.append((s + k * g, (.9 ** k) * rng.uniform(.5, 1) * _vox(f * (1.25 - .035 * k) * (1 + .1 * np.exp(-t / .03)), .12, (rng.uniform(600, 780), rng.uniform(1100, 1400)), 14) * np.sin(np.pi * t / .12) ** .7))
        p += [(s + k * g - .03, .25 * flt(noise(.05), "band", [900, 3000]) * np.sin(np.pi * T(.05) / .05)) for k in range(6)]
    return room(put(2.4, p), .7, .25, 3500)
def clatter(): return room(put(1, [(a, g * bell([(1700 * k, 1, 1), (2900 * k, .7, .7), (4300 * k, .4, .5)], .5, .1)) for a, g, k in ((0, 1, 1), (.13, .7, 1.1), (.22, .5, .95), (.29, .35, 1.05))] + [(0, .6 * kick(180, 70, .2, .04))]), .8, .25, 7000)
def pat(): return norm(put(.6, [(a, .8 * flt(noise(.09), "low", 900) * hit(.09, .006, .02) + .3 * kick(150, 90, .09, .02)) for a in (0, .3)]), .6)
def wag(): return norm(put(1.5, [(i * .15, .8 * kick(150, 85, .12, .025) + .4 * flt(noise(.12), "band", [300, 2000]) * hit(.12, .01, .025)) for i in range(9)]), .5)
def glass(): return room(put(1.8, [(0, flt(noise(.12), "high", 1800) * hit(.12, .0005, .03)), (0, .8 * kick(200, 70, .2, .04))] + [(a, rng.uniform(.1, .45) * _key(rng.uniform(2400, 6200))) for a in np.sort(rng.exponential(.25, 45).clip(0, 1.4))]), .9, .25, 9000)
def riser(): d = 2.2; t = T(d); return norm(sum(sweep((70 + 45 * (t / d) ** 2) * m) / m for m in (1, 1.5, 2.01)) * (t / d) ** 1.4 * np.minimum((d - t) / .2, 1), .5)
from fx_base import boop, crunch, gulp, low_boom, snore, squeak, tick
