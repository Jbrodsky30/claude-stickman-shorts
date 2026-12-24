#!/bin/bash
# The whole job: make.sh words.json out_dir [voice file] [scale, 1 = full size]
# words.json = [{text,start,end}] in seconds, in the script's order (scripts/beat/guess-words.py makes believable ones before a voice exists)
set -e; cd "$(dirname "$0")/../.."; W=$(realpath "$1"); O=$2; V=$3; S=${4:-1}; mkdir -p "$O"
[ -z "$BROWSER" ] && BROWSER=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1)
node --experimental-strip-types --no-warnings scripts/beat/layout.ts "$W" > "$O/shots.json"
python3 scripts/beat/sound.py "$O/shots.json" "$W" "$O/sound" $V
python3 -c "import json,sys; e=json.load(open('$O/sound/env.json')); p=dict(words=json.load(open('$W'))); p.update(env=e) if '$V' else 0; json.dump(p,open('$O/props.json','w'))"
npx remotion render src/index.ts Opening "$O/mute.mp4" --props="$O/props.json" --scale=$S --muted --crf=17 --log=error ${BROWSER:+--browser-executable=$BROWSER}
ffmpeg -v error -y -i "$O/mute.mp4" -i "$O/sound/mix.wav" -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$O/final.mp4"
ffprobe -v error -show_entries format=duration,size:stream=width,height -of default=nw=1 "$O/final.mp4"
