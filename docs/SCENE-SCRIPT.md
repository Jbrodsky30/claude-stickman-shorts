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
| `--check` | Only check the script, render nothing. Takes under a second and needs no browser. Run it right after Claude writes the JSON and send any `error` back to Claude. |
| `--out-dir` | Where files go (default `out/<id>`) |
| `--voices` | Make every line's voice first, through a text to speech server (`TTS_URL`, `TTS_MODEL`, `TTS_API_KEY`). Voice ids per speaker come from the script's `voices` map. If speech fails, that line is timed silently and the problem is listed in `warnings`. |

Files made: `<id>-wide.mp4`, `<id>-tall.mp4`, and with `"midpoint_shot"` also `<id>-tall-part1.mp4` and
`<id>-tall-part2.mp4` (the Instagram split at the midpoint hook). Final audio is set to -17 LUFS in two passes, then measured again (see `loudness`).

The **last line printed** is JSON for automations:

```json
{"ok":true,"id":"ep001","files":["out/ep001/ep001-wide.mp4","out/ep001/ep001-tall.mp4"],"durationSec":312.4,
 "shotTimes":[0,3.3,7.4],"splitAt":160.2,"loudness":{"ep001-wide.mp4":-17.1},"warnings":[]}
```

On failure: `{"ok":false,"error":"..."}` and exit code 1. Everything else (progress) goes to stderr.

## What you can put in a shot

| Field | What it does |
| --- | --- |
| `framing` | How close the camera is. `wide` (the whole place), `medium` (default, full bodies, large), `close` (one face), `over` (past someone's shoulder, needs `over`: who). `focus` picks who a close up is on. |
| `set` | `village`, `hall` (torches), `plain`, `home`, `cave` (dungeon: ruined pillars, hanging lamps, violet crystals), `pit` (bottom of the boss pit), `backend` (hidden service corridor), `ward` (Sleeper ward), `closet` (Milo's mop closet), `office` (city pay office) |
| `features` | Big things added to any set: `pit` (hole in the floor), `staff_door` (STAFF ONLY door, `at` opens it, `at: 0` = already open), `red_seal` (locks the exit), `grime` (black crust over a way out, `at` wipes a hole in it), `shaft` (inside of the pit during a fall, use with `tumble`), `bite_door` (the staff door splits into two rows of teeth, the boss's claw reaches in, `at` it snaps shut and tears the claw off), `lights_out` (the lamps die in three steps from `at`; `at: 0` = already dark), `gate` (stone arch with daylight, `at` an iron gate drops), `pay_window` (the clerk's booth), `sign_door` (closed door with your own `text`), `break_room`, `closet_door` (wedged with a broom, `off` is when it bursts open), `painted_door` (hidden door, `at` it is wiped clean), `time_rack`, `mop_shadow` (a person with a mop), `claw_shadow` (`off` is when it backs away), `footprints` (walk from `x` to `to`), `gunk_wall`, `job_light` (beam that lands on someone), `memories`, `crowd` |
| `characters` | `who`, `x` or `from`/`to`, `action`, `mood`, `facing`, `hold`, `hold2`, `belt`, `tag` (name plate; on nibs a card on his collar, 5 letters or fewer), and `then`: a list of what they do next, each with `at`. `mood: lying` sends the eyebrows way up. `sleeve: false` is Milo after the pit |
| `props` | Things standing or lying around: `kind`, `x`, `at`, `until` (when it is gone), `state` (whole, dropped, broken). A `table` replaces the one built into `home` |
| `placards` | Something to read, shown large: `style` (notice, timecard, paper, board, calendar, sign), `title`, `lines`, `struck` (line crossed out), `ring` (day circled), `stamp` with `stamp_at` |
| `bangs` | Comic sound words like KNOCK KNOCK: `text` (16 letters or fewer), `x`, `y`, `at` |
| `outro` | The closing shot of **every** video: the text big, plus LIKE and SUBSCRIBE buttons. Use "Full story in bio". `outro_at: 2` waits two quiet seconds first (make `seconds` that much longer) |
| `hold` | With `--take`: extra seconds of picture after the shot's last word, so a look or a joke can land |
| `stamp` | Big words at the top for the first two seconds, like TEN MINUTES EARLIER |
| `message` | A phone text sliding in at the top: `from`, `text`, `at` |
| `hud` | System message panel: `title`, `lines`, `theme`, `at`, `side` |
| `card` | Character sheet over the whole shot. Rows you leave out show as LOCKED. |
| `camera` | `push` slow zoom, `pan` sideways drift, `shake` with `shakeAt` |
| `effects` | `glow`, `rays`, `heartbeat` on a character |
| `timer`, `sfx`, `lines` | Corner countdown, sound effects, what is said |

**Actions:** idle, talk, walk, run, wave, raise, point, push, swing, hit, kneel, sit, slip, faint, fall (into a pit), tumble (mid air the whole shot), panic (hands on head),
land (falls in from above), climb (out of a pit). Nibs only: eat. Thrum: roar, rise, lurk (only the head shows over the edge of the pit).

**Props:** mop, broom, bucket, keys, sword, shield, belt, phone, caution_sign, core, pipe, puddle, lantern, claw (one arm of the boss, reaching in from the right; use scale 1.5 or more), talon (one bitten off claw, Nibs can `hold` it in his mouth), badge (STAFF, EXPENDABLE), name_badge (STAFF, MILO, Nibs can `hold` it in his mouth), watch, boot, dead_rat.

**Caption colours.** The storyteller is white, Milo green, Kane red, everyone else blue. Highlights stay yellow.

**One voice, many characters.** Give every speaker the same id in `voices`, then describe how each one sounds in
`tones`. Add `tone` to a line for how that moment is said ("Whispered, scared."). `take`: another number gives another
reading of that line. Only `--voices` with Qwen3-TTS CustomVoice 1.7B uses these; one continuous take (below) does not. Lines that did not change keep their
recording, so a fix to one line leaves the rest alone.

**Cues.** Every `at` takes seconds or, better, **a word that is said in that shot**. `"at": "sword"` happens when the
voice says "sword", so actions stay in time when real voices replace the silent timing. If the word comes twice, the
first one counts.

**Positions** (`x`, `to`) are always places in the finished frame, 0 left to 1 right, whatever the framing. Keep people
at least 0.25 apart in medium shots, or they overlap in the tall video.

**Safe areas** are automatic. Wide: captions stay under the feet. Tall: faces, panels and captions stay clear of the
TikTok and Reels buttons (top 215 px, right 140 px, everything under 1440 px). Close ups have captions over the chest,
never over the face.

**Eating.** Give Nibs `"action": "eat", "target": "sword"`. The sword leaves whoever holds it, flies to his mouth and is
chewed up. One meal takes about 1.1 seconds, so leave three words between meals.

## Prompt for Claude (paste into the automation)

> You turn an approved episode script into a scene script for a 2D cartoon engine. Output only JSON that matches
> the schema below.
>
> Show, don't tell: for every line, ask "with the sound off, would I see this?" If a line names a thing, that thing is
> in the shot (`hold`, `props`, `features`). If a line names an action, someone does it at that word (`then` with
> `at` set to the word). If the engine cannot show it, reword the line.
>
> Camera: one shot per beat, new shot every 2 to 5 seconds. Never use the same `framing` more than twice in a row. Open
> on something happening. Use `close` for a threat, a joke's face or a reaction, `over` when someone is judged or
> targeted, `wide` for a new place or the boss.
>
> Lines: one or two short sentences, under 14 words, speaker's own id in `speaker`, 1 to 2 `highlight` words.
> Every cue word must be spoken in that same shot.
>
> Characters: 1 to 3 per shot, at least 0.25 apart. Milo holds the mop unless he has lost it. Set `mood` on everyone
> and change it in `then` when the news lands.
>
> System: `hud` and `card` theme is teal for Nibs and the back end, gold for the Crown and the System, red for danger.
> Show only stats, skills and gear unlocked by this episode and leave the other rows out. Put the `hud` on the side
> away from the faces. Use `glow` and `rays` only for real power moments. End the episode on a `card` when something on
> the sheet changed.
>
> Set `midpoint_shot` to the shot where the midpoint hook starts.
> Cast ids: milo, mom, theo, kane, fighter, keeper, nibs, thrum (pit boss), dustrat (small monster), villager1 to
> villager5.
> Schema: (paste docs/episode.schema.json)

Worked examples: `episodes/samples/sample-a-climb-v2.json` (drama) and `episodes/samples/sample-d-comedy-v2.json`
(comedy). Pasting one of them after the schema helps a lot.

## Adding things

- **New character:** add a `Look` in `src/cast/cast.ts` and an id in `CAST`.
- **New set:** draw it as an SVG component (see `src/sets/Village.tsx`), add its name to `SetName` in
  `src/episode/types.ts`, the `SetArt` switch in `src/episode/Episode.tsx` and the schema. The validator reads the schema.
- **New prop:** draw it in `src/kit/Props.tsx` (name, box, art), then add the name to every prop list in the schema (seven places, search for caution_sign).
- **New action:** add it to `src/episode/staging.ts`, `Action` in `types.ts` and the two action lists in the schema.
- **New sound effect:** add a function to `scripts/audio/decide_sfx.py` and run `npm run sfx`.
- If you change shot timing rules in `src/episode/layout.ts`, change the copy at the top of the timing section
  in `scripts/render-episode.mjs` too.

## Make him sound like a person

Every script needs a few moments where the storyteller thinks out loud. Four that work:

- **Spiral:** a worry gets bigger. "What was I going to do? How was I going to make it home to my mom?"
- **Cut himself off:** right after it, with a pause. "Wait. Strike that. Something behind me is chewing."
- **Pep talk or telling off:** "No. Stop it, Milo. Get up."
- **Aside:** three to six words after a fact. "F rank. There is no G. I asked."

A spiral must raise the stakes and something must interrupt it. One in a Short, one every minute or so in an episode, and
cut a plain line somewhere else to pay for it. Put each thought on its own line so it gets its own `pause`.

## Voice: one take beats many clips

Best pacing: record the whole script in ONE go (any voice tool, or your own microphone), then let the shots follow it.

```bash
node scripts/render-episode.mjs episodes/pilot/short1-bait.json --format tall --take my-take.wav
```

The take must say the lines in order. Whisper finds each word and the cuts land just before the next shot's first word.
No Whisper? Add `--take-words words.json`, a list of `{ "text", "start", "end" }` in seconds. In this mode the `seconds`
of a shot is ignored (except the outro and shots with no lines), because the recording decides the timing.
For a reveal, or when he cuts himself off, put `"pause": 0.9` on the line: the picture holds until at least that much silence has passed.
`--voices` still makes one clip per line. It is handy for a quick test, but every line starts cold and sounds more robotic.
