"""Turn hsk-2.txt and hsk-3.txt into source-data/workbook/*.json.

The questions are original. They follow the sections, focus characters and
words of each lesson in the New HSK Course workbooks. Listening is left out.

One line is one section of a lesson (#n):
  B radicals | example:character:rest:pinyin:radical   build the character
  C ab | sentence with (answer)                        similar characters
  P character readings | sentence <character>=reading  readings
  F, W +extra | sentence with (answer)                 word bank
  M +extra reply | line=>reply                         matching
  R passage || question | right | wrong | wrong        reading
  Y sentence with (character:pinyin)                   write the character
  O word/word/word || other order;other order          put in order
"""
import json, random, re
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "source-data" / "workbook"
START = {2: [1 + 10 * n for n in range(15)],
         3: [1, 11, 20, 29, 38, 47, 57, 66, 75, 85, 94, 103, 112, 121, 130, 139, 148, 157]}
KINDS = "B C P F W M R Y O".split()
NAMES = dict(B="radical", C="similar", P="reading-aloud", F="topic-words", W="key-words",
             M="match", R="comprehension", Y="write", O="order")


def blank(text):
    found = re.findall(r"\(([^)]+)\)", text)
    assert len(found) == 1, text
    return re.sub(r"\([^)]+\)", "＿＿", text), found[0]


def shuffled(rng, items):
    items = list(items)
    assert len(set(items)) == len(items), items
    rng.shuffle(items)
    return items


def choice(question, options, answer, **more):
    return dict(question=question, options=options, answerIndex=options.index(answer), **more)


def section(kind, lines, rng):
    items, extra = [], {}
    if kind == "R":
        for line in lines:
            passage, *blocks = line.split("||")
            questions = []
            for block in blocks:
                q, right, *wrong = block.split("|")
                assert len(wrong) == 2, block
                questions.append(choice(q, shuffled(rng, [right, *wrong]), right))
            for i, q in enumerate(questions):
                items.append(dict(q, passage=passage if i == 0 else None))
        return items, extra
    assert len(lines) == 1, (kind, lines)
    if kind == "O":
        for part in re.split(r"(?<!\|)\|(?!\|)", lines[0]):
            main, *others = part.split("||")
            end = main[-1]
            assert end in "。？！", main
            words = main[:-1].split("/")
            answers = [words] + [o.split("/") for o in (others[0].split(";") if others else [])]
            for a in answers:
                assert sorted(a) == sorted(words), (a, words)
            mixed = words[:]
            while mixed in answers:
                rng.shuffle(mixed)
            items.append(dict(words=mixed, end=end, answers=["".join(a) for a in answers]))
        return items, extra
    head, *rest = lines[0].split("|")
    if kind == "Y":
        for text in lines[0].split("|"):
            question, found = blank(text)
            char, pinyin = found.split(":")
            items.append(dict(question=question, pinyin=pinyin, answer=char))
    elif kind == "B":
        options = head.split()
        for text in rest:
            example, char, part, pinyin, radical = text.split(":")
            assert example.count(char) == 1, text
            items.append(choice(example.replace(char, "＿＿"), options, radical, part=part, pinyin=pinyin, character=char))
    elif kind == "C":
        for text in rest:
            question, answer = blank(text)
            items.append(choice(question, list(head), answer))
    elif kind == "P":
        char, readings = head.split()
        for text in rest:
            question, answer = text.rsplit("=", 1)
            assert f"<{char}>" in question, text
            items.append(choice(question.replace("<", "【").replace(">", "】"), readings.split("/"), answer))
    elif kind in "FW":
        pairs = [blank(t) for t in rest]
        options = shuffled(rng, [a for _, a in pairs] + [head[1:]])
        items = [choice(q, options, a) for q, a in pairs]
    elif kind == "M":
        pairs = [t.split("=>") for t in rest]
        extra["replies"] = shuffled(rng, [b for _, b in pairs] + [head[1:]])
        items = [dict(question=a, answerIndex=extra["replies"].index(b)) for a, b in pairs]
    return items, extra


for level, count in ((2, 15), (3, 18)):
    lessons = {}
    for block in (HERE / f"hsk-{level}.txt").read_text("utf8").split("#")[1:]:
        number, *lines = block.strip().split("\n")
        rng = random.Random(f"{level}-{number}")
        found = {}
        for line in lines:
            found.setdefault(line[0], []).append(line[2:])
        assert set(found) <= set(KINDS), found.keys()
        sections = []
        for kind in KINDS:
            if kind not in found:
                continue
            items, extra = section(kind, found[kind], rng)
            for i, item in enumerate(items):
                item["id"] = f"{NAMES[kind]}-{i + 1}"
            sections.append(dict(kind=NAMES[kind], **extra, items=items))
        lessons[number] = dict(bookPage=START[level][int(number) - 1], sections=sections)
    assert [int(n) for n in lessons] == list(range(1, count + 1))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"hsk-{level}.json").write_text(json.dumps(lessons, ensure_ascii=False, indent=1) + "\n", "utf8")
    totals = [sum(len(s["items"]) for s in l["sections"]) for l in lessons.values()]
    print(f"HSK {level}: {count} lessons, {sum(totals)} questions, {min(totals)}-{max(totals)} each")
