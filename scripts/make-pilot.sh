#!/bin/bash
# Makes the pilot videos WITH a voice: four Shorts (tall) and Episode 1 (wide). Free, all on this Mac.
#   bash scripts/make-pilot.sh audition               no video: hear the storyteller read all of Short 1
#   bash scripts/make-pilot.sh                        all five videos
#   bash scripts/make-pilot.sh short3-goat            just one (a file name from episodes/pilot, without .json)
# Settings, written in front of the command:
#   VOICE_MODEL=chatterbox    the other free voice (default ming)
#   VOICE_REF=me.wav VOICE_REF_TEXT="words said in me.wav"    your own voice as the storyteller
#   TAKE=2                    another performance of the same words
# The whole script is spoken in one go and the shots follow the voice, so the pauses are natural (see voice-take.py).
# A recording is kept and reused until the words or the settings change.
set -u
cd "$(dirname "$0")/.." || exit 1
MODEL="${VOICE_MODEL:-ming}"
TAKE="${TAKE:-1}"
names=("$@")
[ $# -eq 0 ] && names=(short1-bait short2-door short3-goat short4-wetfloor ep001)
for name in "${names[@]}"; do
  [ "$name" = audition ] || [ -f "episodes/pilot/$name.json" ] || { echo "There is no episodes/pilot/$name.json"; exit 1; }
done
mkdir -p out/pilot

# Speaks one script. $1 is its name. The first run also downloads the voice (several GB).
speak() {
  local take="out/pilot/$1-$MODEL.wav" key extra=()
  [ -n "${VOICE_REF:-}" ] && extra=(--ref "$VOICE_REF" --ref-text "${VOICE_REF_TEXT:-}")
  key="$(node -e 'console.log(JSON.stringify(JSON.parse(require("fs").readFileSync(process.argv[1])).shots.flatMap((s) => (s.lines ?? []).map((l) => l.text))))' "episodes/pilot/$1.json") $TAKE ${VOICE_REF:-}"
  [ -f "$take" ] && [ "$(cat "$take.key" 2>/dev/null)" = "$key" ] && return 0
  rm -f "$take.key"
  scripts/voice-take.sh "episodes/pilot/$1.json" "$take" --model "$MODEL" --take "$TAKE" ${extra[@]+"${extra[@]}"} >"out/pilot/$1-voice.log" 2>&1 || return 1
  printf '%s' "$key" >"$take.key"
}

bad=0
for name in "${names[@]}"; do
  script=$name; [ "$name" = audition ] && script=short1-bait
  echo "Speaking $script..."
  if ! speak "$script"; then
    echo "  FAILED: $(tail -1 "out/pilot/$script-voice.log")"; bad=1; continue
  fi
  if [ "$name" = audition ]; then
    listen="out/pilot/$script-$MODEL-paused.wav"
    node scripts/pause-take.mjs "episodes/pilot/$script.json" "out/pilot/$script-$MODEL.wav" "$listen" >"out/pilot/$script-pause.log" 2>&1 ||
      { echo "  The voice worked, but its extra pauses did not: $(tail -1 "out/pilot/$script-pause.log")"; listen="out/pilot/$script-$MODEL.wav"; }
    echo "  Listen: open $listen"; continue
  fi
  format=tall; [ "$name" = ep001 ] && format=wide
  echo "Making $name..."
  if node scripts/render-episode.mjs "episodes/pilot/$name.json" --format $format --take "out/pilot/$name-$MODEL.wav" --out-dir out/pilot \
    >"out/pilot/$name.result.txt" 2>"out/pilot/$name.log"; then
    echo "  Done: out/pilot/$name-$format.mp4"
  else
    echo "  FAILED: $(tail -1 "out/pilot/$name.result.txt")"; bad=1
  fi
done
exit $bad
