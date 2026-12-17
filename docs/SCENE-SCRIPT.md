# Scene scripts: from words to video

A **scene script** is a small JSON file that says, shot by shot, where we are, who is on screen, what they do and
what is said. Claude writes it from the approved story script. The engine turns it into finished MP4s.

```
approved script  ->  Claude writes episode JSON  ->  node scripts/render-episode.mjs  ->  wide + tall MP4s
```

- Rules for the file: `docs/episode.schema.json` (paste this into Claude's prompt, or use it for structured output).
- A full working example: `episodes/example.json`.

## Render command

```bash
node scripts/render-episode.mjs episodes/ep001.json --format both --out-dir out/ep001 --voices
```

| Option | Meaning |
| --- | --- |
| `--format wide` / `tall` / `both` | 1920x1080 for YouTube, 1080x1920 for TikTok, Reels and Shorts, or both (default) |
| `--out-dir` | Where files go (default `out/<id>`) |
| `--voices` | Make every line's voice first, through a text to speech server (`TTS_URL`, `TTS_MODEL`, `TTS_API_KEY`). Voice ids per speaker come from the script's `voices` map. If speech fails, that line is timed silently and the problem is listed in `warnings`. |

Files made: `<id>-wide.mp4`, `<id>-tall.mp4`, and with `"midpoint_shot"` also `<id>-tall-part1.mp4` and
`<id>-tall-part2.mp4` (the Instagram split at the midpoint hook). Final audio is set to about -17 LUFS.

The **last line printed** is JSON for automations:

```json
{"ok":true,"id":"ep001","files":["out/ep001/ep001-wide.mp4","out/ep001/ep001-tall.mp4"],"durationSec":312.4,
 "shotTimes":[0,3.3,7.4],"splitAt":160.2,"warnings":[]}
```

On failure: `{"ok":false,"error":"..."}` and exit code 1. Everything else (progress) goes to stderr.

## What you can put in a shot

| Field | What it does |
| --- | --- |
| `set` | `village` (golden hour, layered hills and houses), `hall` (dark stone hall with torches), `plain` (soft backdrop for close dialogue), `home` (family home at night), `cave` (dungeon cave with glowing crystals), `backend` (hidden service corridor: pipes, flickering tube lights, a STAFF ONLY door), `ward` (Sleeper ward: beds and heart monitors) |
| `camera` | `push` slow zoom (1.0 to 1.3), `pan` sideways drift (-1 to 1, in the village the layers move at different speeds for depth), `shake` impact |
| `characters` | `who` (cast id), `action` (idle, walk, wave, raise, point, talk), `x` or `from`/`to` (0 to 1 across the frame), `facing`, `mood` (neutral, happy, sad, angry, worried, surprised), `scale` |
| `effects` | `glow` or `rays` around a character, starting `at` seconds into the shot |
| `timer` | Corner countdown card: `label` and `from` seconds |
| `sfx` | Sound effects by name (files in `public/audio/sfx/`) at a time in the shot |
| `lines` | What is said: `speaker`, `text`, `highlight` words in yellow. The speaker's mouth moves while it is spoken. |

Shots get as long as their lines need (about 2.6 words per second without audio, or the real voice length).

## Prompt for Claude (paste into the automation)

> You turn an approved episode script into a scene script for a 2D cartoon engine. Output only JSON that matches
> the schema below. Rules: one shot per beat, change shot at least every 3 to 6 seconds, one or two sentences per
> line, keep every line under 18 words, put the speaker's own id in `speaker`, use `mood` to show feelings, use
> `walk` when someone enters, use `glow` and `rays` only for real power moments, set `midpoint_shot` to the shot
> where the midpoint hook starts, and only show system elements that have been unlocked by this episode.
> Available sets: village, hall, plain, home, cave, backend, ward. Available cast ids: milo, mom, theo, kane, keeper, nibs (goat),
> villager1 to villager5.
> Schema: (paste docs/episode.schema.json)

## Adding things

- **New character:** add a `Look` in `src/cast/cast.ts` and an id in `CAST`.
- **New set:** draw it as an SVG component (see `src/sets/Village.tsx`), add its name to `SetName` in
  `src/episode/types.ts`, the render switch in `src/episode/Episode.tsx`, the list in `scripts/render-episode.mjs`
  and the schema.
- **New sound effect:** add a function to `scripts/audio/decide_sfx.py` and run `npm run sfx`.
- If you change shot timing rules in `src/episode/layout.ts`, change the copy at the top of the timing section
  in `scripts/render-episode.mjs` too.
