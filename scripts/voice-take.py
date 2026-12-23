#!/usr/bin/env python3
"""Speaks a whole scene script as ONE continuous recording, with a free voice model on this Mac.

    scripts/voice-take.sh episodes/pilot/short1-bait.json out/pilot/take.wav [--model ming|chatterbox]
                          [--voice US_James] [--ref me.wav --ref-text "words said in me.wav"] [--take 2]

Lines are joined into passages of up to 20 seconds, so the voice hears its own context. A new passage starts where the
script has a "pause", so separate thoughts stay separate instead of running together.
Every passage after the first copies the first one (or your --ref recording), so it stays the same storyteller.
Then: node scripts/render-episode.mjs <script> --take out/pilot/take.wav
"""
import argparse
import json
import re
import sys
import wave

import numpy as np

MODELS = {
    "ming": "mlx-community/Ming-3.0-tts-tiny-8bit",  # MIT licence, about 8 GB of memory
    "chatterbox": "mlx-community/chatterbox-multilingual-v3",  # MIT licence
}
LIMIT = 300  # letters per passage, about 20 seconds
ENOUGH = 90  # shorter passages than this sound cut off, so they wait for the next pause


def passages(script):
    """[(silence before it, text)]. A new passage starts where the script asks for a real pause, or where one is full.
    Whole lines only: a sentence is never cut in half."""
    out = []
    for line in (l for s in script["shots"] for l in s.get("lines", [])):
        text, pause = line["text"].strip(), line.get("pause", 0)
        size = len(out[-1][1]) if out else 0
        if out and not (size + len(text) >= LIMIT or (pause >= 0.6 and size >= ENOUGH)):
            out[-1][1] += " " + text
        else:
            out.append([max(0.3, pause), text])
    return out


def trim(audio, rate):
    """Cuts dead air at both ends, keeping a little breath."""
    size = rate // 100
    level = np.array([np.abs(audio[i : i + size]).max() for i in range(0, max(1, len(audio) - size), size)])
    loud = np.flatnonzero(level > max(0.01, level.max() * 0.03))
    if not len(loud):
        sys.exit("The voice model returned silence. Try again with --take 2")
    return audio[max(0, loud[0] * size - rate // 20) : (loud[-1] + 1) * size + rate // 8]


def write(path, audio, rate):
    with wave.open(path, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script")
    ap.add_argument("out")
    ap.add_argument("--model", choices=MODELS, default="ming")
    ap.add_argument("--voice", default="US_James", help="built in voice (ming only)")
    ap.add_argument("--ref", help="a clean 10 second recording of the voice to copy. Only your own voice, or one you may use")
    ap.add_argument("--ref-text", help="exactly what is said in --ref")
    ap.add_argument("--take", type=int, default=1, help="another number gives another performance")
    a = ap.parse_args()
    if a.ref and a.model == "ming" and not a.ref_text:
        ap.error('--ref needs --ref-text "the words said in it"')

    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    with open(a.script, encoding="utf8") as f:
        parts = passages(json.load(f))
    model = load_model(MODELS[a.model])
    ref, ref_text = a.ref, a.ref_text
    pieces, rate = [], None
    for i, (pause, text) in enumerate(parts):
        print(f"passage {i + 1} of {len(parts)}: {text[:60]}", flush=True)
        seed = 1000 * a.take + i
        mx.random.seed(seed)
        if a.model == "ming":
            how = dict(ref_audio=ref, ref_text=ref_text, lang_code="en") if ref else dict(voice=a.voice)
            result = model.generate(text, seed=seed, max_tokens=600, **how)
        else:
            # More expression, and a lower cfg so it does not rush. Values from the Chatterbox authors' own tips.
            how = dict(ref_audio=ref) if ref else {}
            result = model.generate(text, exaggeration=0.7, cfg_weight=0.3, **how)
        chunks = []
        for r in result:
            chunks.append(np.array(r.audio, dtype=np.float32).reshape(-1))
            rate = r.sample_rate
        if not chunks:
            sys.exit("The voice model returned nothing. Try again with --take 2")
        audio = trim(np.concatenate(chunks), rate)
        if i:
            pieces.append(np.zeros(int(rate * pause), dtype=np.float32))
        pieces.append(audio)
        if i == 0 and a.model == "ming" and not ref and len(parts) > 1:
            # Hold on to this storyteller: later passages copy the first one.
            ref, ref_text = re.sub(r"\.wav$", "", a.out) + ".voice.wav", text
            write(ref, audio, rate)
    take = np.concatenate(pieces)
    peak = float(np.abs(take).max())
    write(a.out, take * (0.89 / peak), rate)
    print(f"Saved {a.out} ({len(take) / rate:.0f} seconds)")


if __name__ == "__main__":
    main()
