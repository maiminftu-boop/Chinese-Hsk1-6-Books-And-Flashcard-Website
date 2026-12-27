"""Records every French text of the lessons as an MP3 file.

Run after build.py:  python3 scripts/french/audio.py path/to/fr_FR-siwis-medium.onnx
Needs `pip install piper-tts` and ffmpeg. Writes public/audio/fr/<key>.mp3 and
stores the key in the lesson file as "audio". Existing files are not made again.
Browsers keep these files for a year, so the key changes with the sounds.
Voice: SIWIS French Speech Synthesis Database, CC BY 4.0.
"""
import hashlib
import json
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from piper import PiperVoice, SynthesisConfig

from pronounce import phonemes

APP = Path(__file__).resolve().parents[2]
LESSONS = APP / "source-data/french/vite-et-bien-1.json"
OUT = APP / "public/audio/fr"
RECIPE = "siwis-1"
voice = None


def load(model):
    global voice
    voice = PiperVoice.load(model, config_path=model + ".json")


def record(job):
    text, pace = job
    sentences = phonemes(voice, text)
    key = hashlib.sha1(f"{RECIPE}|{pace}|{'|'.join(sentences)}".encode()).hexdigest()[:12]
    path = OUT / f"{key}.mp3"
    if path.exists():
        return text, key
    rate = voice.config.sample_rate
    config = SynthesisConfig(length_scale=pace, noise_scale=0.5, noise_w_scale=0.5)
    parts = [np.zeros(int(rate * 0.08), np.float32)]
    for sentence in sentences:
        sound = voice.phoneme_ids_to_audio(voice.phonemes_to_ids(list(sentence)), config)
        parts += [sound / max(np.abs(sound).max(), 1e-6) * 0.85, np.zeros(int(rate * 0.2), np.float32)]
    pcm = (np.concatenate(parts) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "40k", str(path)], input=pcm, check=True)
    return text, key


if __name__ == "__main__":
    lessons = json.loads(LESSONS.read_text("utf8"))
    words = [w for l in lessons for g in l["wordGroups"] for w in g["words"]]
    lines = [p for l in lessons for p in l["phrases"]] + [x for l in lessons for d in l["dialogues"] for x in d["lines"]]
    OUT.mkdir(parents=True, exist_ok=True)
    keys = {}
    for items, pace in ((words, 1.15), (lines, 1.08)):
        jobs = sorted({(item["fr"], pace) for item in items})
        with ProcessPoolExecutor(2, initializer=load, initargs=(sys.argv[1],)) as pool:
            found = dict(pool.map(record, jobs, chunksize=16))
        for item in items:
            item["audio"] = found[item["fr"]]
        keys.update({key: 1 for key in found.values()})
    for old in OUT.glob("*.mp3"):
        if old.stem not in keys:
            old.unlink()
    LESSONS.write_text(json.dumps(lessons, ensure_ascii=False, indent=1) + "\n", "utf8")
    print(len(keys), "files", round(sum(f.stat().st_size for f in OUT.glob("*.mp3")) / 1e6, 1), "MB")
