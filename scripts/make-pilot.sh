#!/bin/bash
# Makes the pilot videos WITH voices: four Shorts (tall) and Episode 1 (wide).
#   bash scripts/make-pilot.sh                  all five
#   bash scripts/make-pilot.sh short3-goat      just one (a file name from episodes/pilot, without .json)
# Starts the free Kokoro voice server if it is not already running, and stops it again at the end.
set -u
cd "$(dirname "$0")/.." || exit 1
export TTS_URL="${TTS_URL:-http://127.0.0.1:8880}"
export TTS_MODEL="${TTS_MODEL:-mlx-community/Kokoro-82M-bf16}"

names=("$@")
[ $# -eq 0 ] && names=(short1-bait short2-door short3-goat short4-wetfloor ep001)
for name in "${names[@]}"; do
  [ -f "episodes/pilot/$name.json" ] || { echo "There is no episodes/pilot/$name.json"; exit 1; }
done

mkdir -p out/pilot
SERVER=""
trap '[ -n "$SERVER" ] && kill "$SERVER" 2>/dev/null' EXIT
up() { curl -s -o /dev/null --max-time 3 "$TTS_URL/"; }
if ! up; then
  command -v mlx_audio.server >/dev/null || { echo "The voice server is not installed. Run: uv tool install \"mlx-audio[server]\""; exit 1; }
  echo "Starting the voice server..."
  mlx_audio.server --host 127.0.0.1 --port 8880 >out/pilot/voice-server.log 2>&1 &
  SERVER=$!
  for _ in $(seq 60); do up && break; sleep 2; done
  up || { echo "The voice server did not start. The reason is in out/pilot/voice-server.log"; exit 1; }
fi

bad=0
for name in "${names[@]}"; do
  format=tall; [ "$name" = ep001 ] && format=wide
  echo "Making $name..."
  if ! node scripts/render-episode.mjs "episodes/pilot/$name.json" --format $format --voices --out-dir out/pilot \
    >"out/pilot/$name.result.txt" 2>"out/pilot/$name.log"; then
    echo "  FAILED: $(tail -1 "out/pilot/$name.result.txt")"; bad=1; continue
  fi
  # A line whose voice failed is only a warning in the engine. Here it matters, so say it loudly.
  if tail -1 "out/pilot/$name.result.txt" | grep -qi "voice failed"; then
    echo "  WARNING: some lines have no voice. Details: out/pilot/$name.result.txt"; bad=1
  else
    echo "  Done: out/pilot/$name-$format.mp4"
  fi
done
exit $bad
