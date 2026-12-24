"""Believable word times before the voice exists. python3 guess-words.py words.txt out.json [words per minute]"""
import json, re, sys
wpm = float(sys.argv[3]) if len(sys.argv) > 3 else 205
paras = [p for p in open(sys.argv[1]).read().split("\n\n") if p.strip()]
raw = []
for p in paras:
    ws = p.split()
    for i, w in enumerate(ws):
        n = max(1, len(re.findall(r"[aeiouy]+", re.sub(r"e\b", "", w.lower())))) + len(w) * .12
        gap = .9 if re.search(r"[.?!]\"?$", w) else .45 if w.rstrip('"').endswith(",") else 0
        raw.append([w, n, gap + (.6 if i == len(ws) - 1 else 0)])
k = len(raw) * 60 / wpm / sum(a + b for _, a, b in raw); t = .12; out = []
for w, n, g in raw: out.append(dict(text=w, start=round(t, 3), end=round(t + n * k, 3))); t += (n + g) * k
json.dump(out, open(sys.argv[2], "w")); print(len(out), "words", round(t, 1), "s")
