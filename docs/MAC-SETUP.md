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

## 4. Free local voices (Kokoro)

Kokoro is a free voice model that runs on your Mac. The easiest way to run it is a ready made "container":

1. Install **Docker Desktop** from https://www.docker.com/products/docker-desktop/ and open it once.
2. Start the voice server (leave this Terminal window open):

   ```bash
   docker run --rm -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest
   ```

3. In a second Terminal window, render with voices:

   ```bash
   cd ~/studio/claude-stickman-shorts
   TTS_URL=http://localhost:8880 TTS_MODEL=kokoro node scripts/render-episode.mjs episodes/example.json --voices
   ```

Voice ids such as `af_heart` (female) and `am_adam` (male) go in the script's `voices` map. Any other
OpenAI compatible voice server works the same way (VoiceStudio with Chatterbox or Qwen3-TTS, or a paid API):
change `TTS_URL`, `TTS_MODEL` and, if needed, `TTS_API_KEY`.

## 5. Preview and edit by hand

```bash
npm run dev
```

This opens Remotion Studio in your browser: pick a composition on the left (Episode, StyleTest-Wide, …) and scrub
through it frame by frame.
