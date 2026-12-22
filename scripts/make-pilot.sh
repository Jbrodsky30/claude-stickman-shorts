#!/bin/bash
# Makes the pilot videos WITH voices: four Shorts (tall) and Episode 1 (wide).
#   bash scripts/make-pilot.sh                  all five
#   bash scripts/make-pilot.sh audition         no video: hear two voices act the same lines, to pick one (about a minute)
#   bash scripts/make-pilot.sh short3-goat      just one (a file name from episodes/pilot, without .json)
# One voice (Qwen3-TTS) acts every character. How each one sounds is in the script's "tones" and each line's "tone".
# Starts the free voice server if it is not already running, and stops it again at the end.
set -u
cd "$(dirname "$0")/.." || exit 1
export TTS_URL="${TTS_URL:-http://127.0.0.1:8880}"
export TTS_MODEL="${TTS_MODEL:-mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16}"

names=("$@")
[ $# -eq 0 ] && names=(short1-bait short2-door short3-goat short4-wetfloor ep001)
for name in "${names[@]}"; do
  [ "$name" = audition ] && continue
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

# Speaks four lines with one voice, one character each, and joins them into a single file.
audition() {
  local voice=$1 i=0 who tone text list="out/pilot/audition-$1.txt"
  : >"$list"
  while IFS='|' read -r who tone text; do
    i=$((i + 1))
    node scripts/voiceover.mjs "audition-$voice-$i" "$text" --voice "$voice" --tone "$tone" --trim --loud -16 >/dev/null </dev/null || return 1
    echo "file '$PWD/public/audio/voice/audition-$voice-$i.wav'" >>"$list"
  done <<'LINES'
storyteller|A young man telling a true story to a friend. Natural, dry humour, close to the microphone. Quiet and tense.|The captain needed somebody to feed to the monster.
Kane|A powerful older captain. Deep, slow, smooth and cold. Never raises his voice.|Thank you, Milo.
fighter|A big, loud, proud warrior. Rough and booming. Furious shout.|Tell your pet to back off!
Milo|A nervous teenage boy, slightly higher and quicker. Slow, horrified whisper.|That is not a goat.
LINES
  ffmpeg -v error -y -f concat -safe 0 -i "$list" "out/pilot/audition-$voice.wav" && echo "  Listen: open out/pilot/audition-$voice.wav"
}

bad=0
for name in "${names[@]}"; do
  if [ "$name" = audition ]; then
    echo "Making the voice audition (the first time also downloads the voice, a few GB)..."
    for voice in aiden ryan; do audition $voice || { echo "  FAILED for $voice. The reason is above or in out/pilot/voice-server.log"; bad=1; }; done
    continue
  fi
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
