"""Turn vb1-*.txt into source-data/french/vite-et-bien-1.json.

The dialogues, texts and questions are original. They follow the units, topics
and word lists of the textbook. Grammar notes are left out on purpose.

  # number|level|title|vi|en
  X phrase=vi=en                    useful phrases
  N heading vi/en: word=vi=en; ...  words; *m or *f gives a hidden gender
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
OUT = HERE.parents[1] / "source-data" / "french" / "vite-et-bien-1.json"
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
            answers = [words] + [o.split("/") for o in others]
            for a in answers:
                assert sorted(a) == sorted(words), (a, words)
            mixed = words[:]
            while mixed in answers:
                rng.shuffle(mixed)
            items.append(dict(words=mixed, end=end, answers=[" ".join(a) for a in answers]))
    for i, item in enumerate(items):
        item["id"] = f"{NAMES[kind]}-{i + 1}"
    return dict(kind=NAMES[kind], **extra, items=items)


lessons, seen, repeated = [], {}, []
lines = [l for f in sorted(HERE.glob("vb1-*.txt")) for l in f.read_text("utf8").split("\n") if l.strip()]
for line in lines:
    if line[0] == "#":
        number, level, fr, vi, en = line[1:].split("|")
        lesson = dict(number=int(number), level=level, title=dict(fr=fr, vi=vi, en=en), bookPage=10 + 8 * (int(number) - 1),
                      phrases=[], wordGroups=[], dialogues=[], exercises=[])
        lessons.append(lesson)
        rng = random.Random(f"vb1-{number}")
        continue
    kind, body = line[0], line[2:]
    if line[1] != " " or kind not in "XNDVMAWGCRO":
        name, text = line.split(": ", 1)
        lesson["dialogues"][-1]["lines"].append(dict(speaker=name, **three(text)))
    elif kind == "X":
        lesson["phrases"].append(three(body))
    elif kind == "N":
        heading, words = body.split(": ", 1)
        vi, en = heading.split("/")
        group = dict(title=dict(vi=vi, en=en), words=[])
        for entry in words.split("; "):
            word = three(entry)
            gender = re.search(r"\*([mf])$", word["fr"])
            word["fr"] = re.sub(r"\*[mf]$", "", word["fr"])
            start = re.match(r"(le|la|un|une)\s", word["fr"])
            if gender:
                word["gender"] = gender.group(1)
            elif start and start.group(1) in ("le", "la"):
                word["gender"] = "m" if start.group(1) == "le" else "f"
            assert "gender" in word or not re.match(r"(l'|les\s)", word["fr"]), word
            word["id"] = slug(word["fr"])
            if word["id"] in seen:
                repeated.append(f"{word['fr']} ({seen[word['id']]}, {number})")
                continue
            seen[word["id"]] = number
            group["words"].append(word)
        if group["words"]:
            lesson["wordGroups"].append(group)
    elif kind == "D":
        lesson["dialogues"].append(dict(title=three(body), lines=[]))
    else:
        lesson["exercises"].append(exercise(kind, body, rng))

assert [l["number"] for l in lessons] == list(range(1, 21))
for l in lessons:
    assert len(l["dialogues"]) == 3 and len(l["exercises"]) == 8, l["number"]
# Run audio.py after this, or the lessons lose their recordings.
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(lessons, ensure_ascii=False, indent=1) + "\n", "utf8")
count = lambda f: sum(f(l) for l in lessons)
print("words", count(lambda l: sum(len(g["words"]) for g in l["wordGroups"])), "phrases", count(lambda l: len(l["phrases"])),
      "dialogues", count(lambda l: len(l["dialogues"])), "lines", count(lambda l: sum(len(d["lines"]) for d in l["dialogues"])),
      "questions", count(lambda l: sum(len(e["items"]) for e in l["exercises"])))
if repeated:
    print("already taught, kept once:", "; ".join(repeated), file=sys.stderr)
