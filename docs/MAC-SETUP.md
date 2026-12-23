# Setting up the engine on your Mac

Copy and paste each block into the **Terminal** app (press Command + Space, type Terminal, press Enter).
Every step explains what it does.

## 1. Install the tools (once)

```bash
# Homebrew: the Mac's app store for developer tools. Skip if `brew -v` already works.
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Node.js runs the engine, ffmpeg handles video and audio files, git downloads the code.
brew install node ffmpeg git
```

## 2. Download the engine

```bash
mkdir -p ~/studio && cd ~/studio
git clone https://github.com/Jbrodsky30/claude-stickman-shorts
cd claude-stickman-shorts
git checkout my-engine      # use main once the pull request is merged
npm install                  # downloads the engine's building blocks (a few minutes)
```

## 3. Test render (no voices)

```bash
node scripts/render-episode.mjs episodes/example.json
open out/example
```

The first run also downloads a small Chrome that Remotion draws frames with. You should see
`example-wide.mp4`, `example-tall.mp4`, and the two tall parts.

## 4. Free local voices (Kokoro) and exact caption timing (Whisper)

Kokoro is a free voice model; mlx-audio runs it natively on Apple Silicon (no Docker needed).
Whisper listens to each voice line and records exactly when every word is spoken, so captions land on time.

```bash
# Install both (uv is a fast Python installer)
uv tool install "mlx-audio[server]"
uv tool install mlx-whisper

# Start the voice server (leave this Terminal window open)
mlx_audio.server --port 8880
```

In a second Terminal window, render with voices:

```bash
cd ~/studio/claude-stickman-shorts
TTS_URL=http://localhost:8880 TTS_MODEL=mlx-community/Kokoro-82M-bf16 \
  node scripts/render-episode.mjs episodes/example.json --voices
```

- Voice ids such as `af_heart` (female) and `am_adam` (male) go in the script's `voices` map.
- If `mlx_whisper` is installed, captions use its real word timings automatically
  (model `mlx-community/whisper-large-v3-turbo`; change with `WHISPER_MODEL`, turn off with `WHISPER=off`).
- Any other OpenAI compatible voice server works the same way (Kokoro-FastAPI in Docker, VoiceStudio with
  Chatterbox or Qwen3-TTS, or a paid API): change `TTS_URL`, `TTS_MODEL` and, if needed, `TTS_API_KEY`.

### The pilot videos in one command

```bash
bash scripts/make-pilot.sh audition        # voice only: the storyteller reads all of Short 1
bash scripts/make-pilot.sh                 # four Shorts and Episode 1, with the voice, into out/pilot
bash scripts/make-pilot.sh short3-goat     # just one of them
```

The voice is Ming 3.0 TTS (free, MIT licence, runs on the Mac, about 8 GB of memory). The first run downloads it. It
speaks the whole script in one go and the shots follow it. Needs a recent mlx-audio (`uv tool upgrade mlx-audio`) and
Whisper for the word times (`uv tool install mlx-whisper`). `VOICE_MODEL=chatterbox` tries the other free voice.
`TAKE=2` gives another performance.

## 5. Preview and edit by hand

```bash
npm run dev
```

This opens Remotion Studio in your browser: pick a composition on the left (Episode, StyleTest-Wide, …) and scrub
through it frame by frame.
