#!/bin/bash
# Runs voice-take.py with the Python that mlx-audio was installed into (uv tool install "mlx-audio[tts]").
set -eu
tool=$(command -v mlx_audio.tts.generate || command -v mlx_audio.server || true)
[ -n "$tool" ] || { echo 'The voice tool is not installed. Run: uv tool install "mlx-audio[server]"'; exit 1; }
py="$(dirname "$(python3 -c 'import os,sys; print(os.path.realpath(sys.argv[1]))' "$tool")")/python"
exec "$py" "$(dirname "$0")/voice-take.py" "$@"
