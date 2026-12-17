# Stick figure engine (my-engine branch)

This branch keeps only the **engine** from the original
[claude-stickman-shorts](https://github.com/SyedBahjat/claude-stickman-shorts) project by Syed Bahjat (MIT licence, see `LICENSE`).
All of the original series' look, cast, sets, stories, voices and media have been removed, so the designs built on top are original.

## What is here

| Part | File | What it does |
| --- | --- | --- |
| Stick figure rig | `src/kit/Stick.tsx` | Poses, distance driven walk (no foot sliding), hand and foot reach (IK), props held in hand |
| Goat rig | `src/kit/Goat.tsx` | **Placeholder** Nibs: walk, chew, mouth open |
| Rooms | `src/sets/Rooms.tsx` | **Placeholder** family home at night, dungeon cave with glowing crystals |
| On screen tools | `src/kit/Overlays.tsx` | Word synced captions, card that slams in, camera push and shake, vignette, blur |
| Mixing helper | `src/kit/mix.ts` | Lowers music while someone speaks ("ducking") |
| Palette and fonts | `src/kit/style.ts` | **Placeholder** colours, replace with the series palette |
| Cast | `src/cast/cast.ts` | **Placeholder** Milo |
| Any shape template | `src/templates/Starter.tsx` | One scene renders 16:9, 9:16 or square |
| Engine test | `src/test/MiloTest.tsx` | 5 second test: Milo walks in and waves, wide and tall |
| Style test | `src/test/StyleTest.tsx` | 6 second look test: layered village, torch hall glow up, timer card, grain |
| Mood effects | `src/kit/Atmos.tsx` | Film grain, glow, light rays, corner timer card |
| Sets | `src/sets/Village.tsx` | **Placeholder** golden hour village (parallax layers) and torch hall |
| Scene script renderer | `src/episode/`, `scripts/render-episode.mjs` | Turns an episode JSON file into wide and tall MP4s, with optional voices and the Instagram split |
| Voice lines | `scripts/voiceover.mjs`, `scripts/voice-trim.mjs`, `scripts/audio/voice_takes.py` | Text to speech, trim, loudness, caption timing, best of 3 takes |
| Sound effects | `scripts/audio/decide_sfx.py` | Generic sound effects made from code (no copyright claims) |
| Video analyser | `scripts/analyze_reference.py` | Measures cuts, pacing, loudness and palette of a reference video |

## Scene scripts

See [docs/SCENE-SCRIPT.md](docs/SCENE-SCRIPT.md) (format, render command, prompt for Claude) and
[docs/MAC-SETUP.md](docs/MAC-SETUP.md) (install on a Mac, free local voices).

```bash
node scripts/render-episode.mjs episodes/example.json --format both
```

## Try it

```bash
npm install
npm run dev                                   # opens Remotion Studio in the browser
npx remotion render src/index.ts MiloTest-Wide out/milo-test-wide.mp4
npx remotion render src/index.ts MiloTest-Tall out/milo-test-tall.mp4
```

Needs Node.js 18+ and ffmpeg. Remotion is free for individuals and companies of up to 3 people; check
[Remotion's licence](https://www.remotion.dev/docs/license) if that changes.
