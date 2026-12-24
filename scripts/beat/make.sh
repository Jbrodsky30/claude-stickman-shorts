#!/bin/bash
# The whole job: make.sh Opening words.json out_dir [voice file] [scale, 1 = full size]     (Opening = the name in src/Root.tsx)
# words.json = [{text,start,end}] in seconds, in the script's order (scripts/beat/guess-words.py makes believable ones before a voice exists)
set -e; cd "$(dirname "$0")/../.."; V=$1; W=$(realpath "$2"); O=$3; A=$4; S=${5:-1}; mkdir -p "$O"
[ -z "$BROWSER" ] && BROWSER=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1)
[ -n "$A" ] && python3 scripts/beat/snap-words.py "$A" "$W" "$O/heard.json" && W="$O/heard.json"
node --experimental-strip-types --no-warnings scripts/beat/layout.ts "$V" "$W" "$O"
python3 scripts/beat/sound.py "$V" "$O" $A
[ "$S" = 0 ] && exit   # scale 0 = sound and props only
npx remotion render src/index.ts "$V" "$O/mute.mp4" --props="$O/props.json" --scale=$S --muted --crf=17 --log=error ${BROWSER:+--browser-executable=$BROWSER}
ffmpeg -v error -y -i "$O/mute.mp4" -i "$O/mix.wav" -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$O/final.mp4"
ffprobe -v error -show_entries format=duration,size:stream=width,height -of default=nw=1 "$O/final.mp4"
