#!/bin/bash
# Quick look: sheet.sh Opening props.json out.jpg [every nth frame] [from-to]   -> small numbered pictures in one image
set -e; [ -z "$BROWSER" ] && BROWSER=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1); N=${4:-20}; R=${5:+--frames=$5}; D=$(mktemp -d)
npx remotion render src/index.ts "$1" "$D/f" --props="$2" --sequence --image-format=jpeg --every-nth-frame=$N --scale=0.3 --muted --log=error $R ${BROWSER:+--browser-executable=$BROWSER} >/dev/null
python3 - "$D/f" "$3" <<'P'
import sys, glob, os, re
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + "/*"), key=lambda f: int(re.findall(r"\d+", os.path.basename(f))[-1])); c = min(9, len(fs)); w, h = Image.open(fs[0]).size
s = Image.new("RGB", (c * w, -(-len(fs) // c) * h))
for i, f in enumerate(fs): s.paste(Image.open(f), (i % c * w, i // c * h)); ImageDraw.Draw(s).text((i % c * w + 6, i // c * h + 4), re.findall(r"\d+", os.path.basename(f))[-1], fill="white")
s.save(sys.argv[2], quality=85); print(s.size, len(fs))
P
rm -rf "$D"
