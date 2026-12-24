"""Speech tools often start a sentence's first word inside the breath before it, so cuts land early. This moves each word after a gap to
where the voice really starts. python3 snap-words.py voice.mp3 words.json out.json"""
import json, subprocess, sys
import numpy as np
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-af", "highpass=f=90", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
h = 160; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); db = 20 * np.log10(e + 1e-9); on = db > np.percentile(db, 90) - 26
ws = json.load(open(sys.argv[2])); moved = []
for i, w in enumerate(ws):
    a = int(w["start"] * 100)
    if a >= len(on) or on[a:a + 3].all(): continue
    lim = int((w["end"] + .25) * 100)
    k = next((j for j in range(a, min(lim, len(on) - 3)) if on[j:j + 3].all()), None)
    if k is None: continue
    s = max(w["start"], k / 100 - .02); moved.append(s - w["start"]); w["start"] = round(s, 3); w["end"] = round(max(w["end"], s + .07), 3)
    if i + 1 < len(ws) and ws[i + 1]["start"] < w["end"]: ws[i + 1]["start"] = w["end"]; ws[i + 1]["end"] = max(ws[i + 1]["end"], w["end"] + .05)
json.dump(ws, open(sys.argv[3], "w")); print(f"{len(moved)} word starts moved, most {max(moved, default=0):.2f} s, middle {np.median(moved or [0]):.2f} s")
