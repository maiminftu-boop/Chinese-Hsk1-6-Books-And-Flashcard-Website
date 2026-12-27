"""Turn the text files of each book into source-data/french/<book>.json.

The dialogues, texts, grammar notes and questions are original. They follow the
units, topics and word lists of the textbooks.

  # number|level|title|vi|en
  X phrase=vi=en                    useful phrases
  N heading vi/en: word=vi=en; ...  words; *m or *f gives a hidden gender, *c none
  P title=vi=en || vi || en || fr=vi=en | ...   grammar point with examples
  D title=vi=en                     dialogue, followed by "Name: text=vi=en"
  V statement=v|f                   true or false about the dialogues
  M +extra | line=>reply            matching
  A +extra | left=>right            matching words
  W +extra | sentence with (word)   word bank
  G sentence with (hint:answer)     typed answer
  C sentence with [right/wrong/wrong]
  R text || question | right | wrong | wrong
  O word/word/word                  put in order; "||" adds another order
"""
import json, random, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "source-data" / "french"
# File name start: book, number of units, dialogues in a unit, page of a unit
BOOKS = {
    "vb1": ("vite-et-bien-1", 20, 3, lambda n: 10 + 8 * (n - 1)),
    "edito-b1": ("edito-b1", 12, 2, lambda n: 11 + [0, 14, 30, 44, 60, 74, 90, 104, 120, 134, 150, 164][n - 1]),
    "edito-b2": ("edito-b2", 12, 2, lambda n: 11 + [0, 14, 30, 44, 60, 74, 90, 104, 120, 134, 150, 164][n - 1]),
}
NAMES = dict(V="true-false", M="match", A="pairs", W="word-bank", G="write-form",
             C="choose", R="comprehension", O="order")


def slug(text):
    plain = unicodedata.normalize("NFD", text.lower().replace("œ", "oe"))
    plain = "".join(c for c in plain if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", plain).strip("-")


def three(text):
    parts = [p.strip() for p in text.split("=")]
    assert len(parts) == 3 and all(parts), text
    return dict(zip(("fr", "vi", "en"), parts))


def shuffled(rng, items):
    items = list(items)
    assert len(set(items)) == len(items), items
    rng.shuffle(items)
    return items


def choice(question, options, answer, **more):
    return dict(question=question, options=options, answerIndex=options.index(answer), **more)


def exercise(kind, body, rng):
    items, extra = [], {}
    if kind == "V":
        for part in body.split("|"):
            text, answer = part.rsplit("=", 1)
            assert answer in "vf", part
            items.append(dict(question=text, truth=True, answerIndex=0 if answer == "v" else 1))
    elif kind in "MA":
        head, *rest = body.split("|")
        assert head[0] == "+", head
        pairs = [r.split("=>") for r in rest]
        extra["replies"] = shuffled(rng, [b for _, b in pairs] + [head[1:]])
        items = [dict(question=a, answerIndex=extra["replies"].index(b)) for a, b in pairs]
    elif kind == "W":
        head, *rest = body.split("|")
        assert head[0] == "+", head
        found = []
        for text in rest:
            answer = re.findall(r"\(([^)]+)\)", text)
            assert len(answer) == 1, text
            found.append((re.sub(r"\([^)]+\)", "____", text), answer[0]))
        options = shuffled(rng, [a for _, a in found] + [head[1:]])
        items = [choice(q, options, a) for q, a in found]
    elif kind == "G":
        for text in body.split("|"):
            hint, answer = re.search(r"\(([^:)]+):([^)]+)\)", text).groups()
            items.append(dict(question=re.sub(r"\([^:)]+:[^)]+\)", "____", text, count=1), hint=hint, answer=answer))
    elif kind == "C":
        for text in body.split("|"):
            options = re.search(r"\[([^\]]+)\]", text).group(1).split("/")
            assert len(options) == 3, text
            items.append(choice(re.sub(r"\[[^\]]+\]", "____", text), shuffled(rng, options), options[0]))
    elif kind == "R":
        passage, *blocks = body.split("||")
        for i, block in enumerate(blocks):
            q, right, *wrong = block.split("|")
            assert len(wrong) == 2, block
            items.append(choice(q, shuffled(rng, [right, *wrong]), right, passage=passage if i == 0 else None))
    elif kind == "O":
        for part in re.split(r"(?<!\|)\|(?!\|)", body):
            main, *others = part.split("||")
            end = re.search(r"\s?[.!?]$", main).group()
            words = main[: -len(end)].split("/")
            # The other orders use the words as they are written in the first.
            chips = {w.lower(): w for w in words}
            answers = [words] + [[chips.get(w.lower(), w) for w in o.split("/")] for o in others]
            for a in answers:
                assert sorted(a) == sorted(words), (a, words)
            mixed = words[:]
            while mixed in answers:
                rng.shuffle(mixed)
            items.append(dict(words=mixed, end=end, answers=[" ".join(a) for a in answers]))
    for i, item in enumerate(items):
        item["id"] = f"{NAMES[kind]}-{i + 1}"
    return dict(kind=NAMES[kind], **extra, items=items)


def grammar(body):
    title, vi, en, examples = body.split(" || ")
    # One sentence on each line. "ne... pas" is not the end of a sentence.
    lines = lambda text: re.split(r"(?<=[^.]\.) ", text)
    return dict(title=three(title), vi=lines(vi), en=lines(en), examples=[three(e) for e in examples.split(" | ")])


def read_word(entry):
    word = three(entry)
    gender = re.search(r"\*([mfc])$", word["fr"])
    word["fr"] = re.sub(r"\*[mfc]$", "", word["fr"])
    start = re.match(r"(le|la|un|une)\s", word["fr"])
    if gender:
        if gender.group(1) != "c":
            word["gender"] = gender.group(1)
    elif start and start.group(1) in ("le", "la") and not re.search(r"^le .*, la ", word["fr"]):
        word["gender"] = "m" if start.group(1) == "le" else "f"
    assert gender or "gender" in word or not re.match(r"(l'|les\s|une?\s)(?!.*, une )", word["fr"]), word
    word["id"] = slug(word["fr"])
    return word


def build(prefix):
    book, units, dialogues, page = BOOKS[prefix]
    path = OUT / f"{book}.json"
    # audio.py stores the name of each recording in the lessons. Keep them.
    old = json.loads(path.read_text("utf8")) if path.exists() else []
    word_audio = {w["fr"]: w["audio"] for l in old for g in l["wordGroups"] for w in g["words"] if "audio" in w}
    line_audio = {x["fr"]: x["audio"] for l in old for x in l["phrases"] + [x for d in l["dialogues"] for x in d["lines"]] if "audio" in x}
    lessons, seen, repeated, rng = [], {}, [], None
    files = sorted(HERE.glob(f"{prefix}-?.txt"))
    for line in [l for f in files for l in f.read_text("utf8").split("\n") if l.strip()]:
        try:
            if line[0] == "#":
                number, level, fr, vi, en = line[1:].split("|")
                lesson = dict(number=int(number), level=level, title=dict(fr=fr, vi=vi, en=en), bookPage=page(int(number)),
                              phrases=[], grammar=[], wordGroups=[], dialogues=[], exercises=[])
                lessons.append(lesson)
                rng = random.Random(f"{prefix}-{number}")
                continue
            kind, body = line[0], line[2:]
            if line[1] != " " or kind not in "XNPDVMAWGCRO":
                name, text = line.split(": ", 1)
                entry = dict(speaker=name, **three(text))
                if entry["fr"] in line_audio:
                    entry["audio"] = line_audio[entry["fr"]]
                lesson["dialogues"][-1]["lines"].append(entry)
            elif kind == "X":
                entry = three(body)
                if entry["fr"] in line_audio:
                    entry["audio"] = line_audio[entry["fr"]]
                lesson["phrases"].append(entry)
            elif kind == "P":
                lesson["grammar"].append(grammar(body))
            elif kind == "N":
                heading, words = body.split(": ", 1)
                vi, en = heading.split("/")
                group = dict(title=dict(vi=vi, en=en), words=[])
                for text in words.split("; "):
                    word = read_word(text)
                    if word["id"] in seen:
                        repeated.append(f"{word['fr']} ({seen[word['id']]}, {number})")
                        continue
                    seen[word["id"]] = number
                    if word["fr"] in word_audio:
                        word["audio"] = word_audio[word["fr"]]
                    group["words"].append(word)
                if group["words"]:
                    lesson["wordGroups"].append(group)
            elif kind == "D":
                lesson["dialogues"].append(dict(title=three(body), lines=[]))
            else:
                section = exercise(kind, body, rng)
                same = [e for e in lesson["exercises"] if e["kind"] == section["kind"]]
                if same:  # a second text joins the first reading section
                    for item in section["items"]:
                        item["id"] = f"{section['kind']}-{len(same[0]['items']) + 1}"
                        same[0]["items"].append(item)
                else:
                    lesson["exercises"].append(section)
        except Exception:
            print("in unit", len(lessons), line[:200], file=sys.stderr)
            raise
    # The grammar of a book that was written earlier is in a file of its own.
    notes = HERE / f"{prefix}-grammar.txt"
    if notes.exists():
        for line in notes.read_text("utf8").split("\n"):
            if line.startswith("#"):
                lesson = lessons[int(line[1:]) - 1]
            elif line.strip():
                lesson["grammar"].append(grammar(line[2:]))
    assert [l["number"] for l in lessons] == list(range(1, units + 1))
    for l in lessons:
        assert len(l["dialogues"]) == dialogues and len(l["exercises"]) >= 8 and l["grammar"], l["number"]
    path.write_text(json.dumps(lessons, ensure_ascii=False, indent=1) + "\n", "utf8")
    count = lambda f: sum(f(l) for l in lessons)
    print(book, "words", count(lambda l: sum(len(g["words"]) for g in l["wordGroups"])), "phrases", count(lambda l: len(l["phrases"])),
          "grammar", count(lambda l: len(l["grammar"])), "lines", count(lambda l: sum(len(d["lines"]) for d in l["dialogues"])),
          "questions", count(lambda l: sum(len(e["items"]) for e in l["exercises"])),
          "without audio", sum("audio" not in w for l in lessons for g in l["wordGroups"] for w in g["words"]))
    if repeated:
        print("already taught, kept once:", "; ".join(repeated), file=sys.stderr)


if __name__ == "__main__":
    for name in sys.argv[1:] or BOOKS:
        build(name)
