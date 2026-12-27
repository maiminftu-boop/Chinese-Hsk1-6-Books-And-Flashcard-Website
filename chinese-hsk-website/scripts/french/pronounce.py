"""How a French text is handed to the voice.

The voice reads some words with English sounds or in the wrong way. After the
text becomes phonemes, those words are replaced here. The site text stays as is.
"""
import re

# word: right phonemes
WORDS = {
    "week-end": "wikˈɛnd", "tee-shirt": "tiʃˈœʁt", "football": "futbˈɔl", "handball": "ɑ̃dbˈal",
    "ping-pong": "piŋpˈɔ̃ɡ", "jogging": "dʒɔɡˈiŋ", "marketing": "maʁketˈiŋ", "mail": "mˈɛl",
    "parking": "paʁkˈiŋ", "pull": "pˈyl", "shampooing": "ʃɑ̃pwˈɛ̃", "chantilly": "ʃɑ̃tijˈi",
    "cuiller": "kyijˈɛʁ", "dos": "dˈo", "vis": "vˈis", "jeune": "ʒˈœn", "jeunes": "ʒˈœn",
    "jeunesse": "ʒœnˈɛs", "master": "mastˈɛʁ", "PME": "peɛmˈø", "Emily": "emilˈi", "Mai": "mˈaj",
    "quatre-vingt-onze": "katʁəvɛ̃ˈɔ̃z", "laid": "lˈɛ", "tournevis": "tuʁnəvˈis", "qu'hier": "kjˈɛʁ",
}
STRESS = re.compile("[ˈˌ]")


def clean(text):
    text = re.sub(r"\s*\([^)]*\)", "", text)
    text = text.replace("’", "'").replace("«", "").replace("»", "").replace("–", ". ")
    # Words in capitals would be spelled out or read as English.
    text = re.sub(r"\b[A-ZÀ-Ý]{2,}\b", lambda m: m.group() if m.group() in ("PME", "HLM", "TGV") else m.group().lower(), text)
    # Dots would make two sentences run together.
    text = re.sub(r"\s*\.\.\.\s*$", ".", text)
    text = re.sub(r"\s*\.\.\.", ",", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text if text[-1] in ".!?" else text + "."


def phonemes(voice, text):
    """Sentences of phonemes, with the known mistakes corrected."""
    text = clean(text)
    sentences = ["".join(s) for s in voice.phonemize(text)]
    for word, right in WORDS.items():
        times = len(re.findall(rf"(?<![\w-]){re.escape(word)}(?![\w-])", text, re.I if word != "Mai" else 0))
        if not times:
            continue
        wrong = STRESS.sub("", "".join("".join(s) for s in voice.phonemize(word)))
        pattern = r"(?<![^\s-])" + "".join(re.escape(c) + "[ˈˌ]?" for c in wrong)
        pattern = pattern.replace(r"(?<![^\s-])", r"(?<![^\s-])[ˈˌ]?", 1) + r"(?=[\s.,!?:;-]|$)"
        done = 0
        for i, sentence in enumerate(sentences):
            sentences[i], n = re.subn(pattern, right, sentence, count=times - done) if done < times else (sentence, 0)
            done += n
        assert done == times, (word, wrong, text, sentences)
    if re.search(r"\ben plus\b", text, re.I):
        sentences = [re.sub(r"(ɑ̃ [ˈˌ]?pl[ˈˌ]?y)(?!s)", r"\1s", s) for s in sentences]
    return [s.replace("zz", "z") for s in sentences]
