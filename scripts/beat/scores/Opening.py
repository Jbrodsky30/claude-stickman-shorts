"""The opening: one D minor tune from start to end. Every section holds a whole number of beats, so each cut lands on a beat."""
from .kit import *
def score(S, at, END):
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
    hush(S["hand"]["from"], at("hand", "me") - .02); hush(at("maw", "mouth") + .55, S["scream"]["from"] + .02, .15, .2); hush(at("off", "off"), at("mop", "mop") - .02, 0, .03); hush(at("eye", "eye") + .5, S["run"]["from"], .2, .2); hush(K1, K1 + .1, 0, .02)
