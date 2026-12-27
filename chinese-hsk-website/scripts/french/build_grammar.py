"""Builds source-data/french/grammar/complete-french.json.

Run: python3 scripts/french/build_grammar.py

The text files follow the chapters of the book, with new text and exercises.
  #number|part|title fr|vi|en
  P title=vi=en || vi || en || fr=vi=en | ...   a section of the chapter
  T head|head ;; cell|cell ;; ...               table of that section, "vi//en" in a cell
  L heading vi/en: fr=vi=en; ...                word list of that section
  D title=vi=en, then "Name: text=vi=en"        dialogue of that section
Exercises are written as in build.py. verbs.txt explains itself.
"""
import json, random, re, sys
from pathlib import Path

from build import OUT, exercise, grammar, read_word, three

HERE = Path(__file__).parent / "complete-french"
PERSONS = ["je", "tu", "il, elle, on", "nous", "vous", "ils, elles"]
VOWELS = "aeiouyéèêâîôûhœ"


def cell(text):
    vi, _, en = text.partition("//")
    return dict(vi=vi, en=en) if en else vi


def book():
    chapters, rng = [], None
    lines = [(f.name, l) for f in sorted(HERE.glob("?.txt")) for l in f.read_text("utf8").split("\n") if l.strip()]
    for name, line in lines:
        try:
            if line[0] == "#":
                number, part, fr, vi, en = line[1:].split("|")
                chapters.append(dict(number=int(number), part=int(part), title=dict(fr=fr, vi=vi, en=en), sections=[], exercises=[]))
                rng = random.Random(f"complete-french-{number}")
                continue
            chapter, kind, body = chapters[-1], line[0], line[2:]
            if line[1] != " " or kind not in "PTLDVMAWGCRO":
                speaker, text = line.split(": ", 1)
                chapter["sections"][-1]["blocks"][-1]["lines"].append(dict(speaker=speaker, **three(text)))
                continue
            if kind == "P":
                chapter["sections"].append(dict(grammar(body), blocks=[]))
            elif kind == "T":
                head, *rows = [[cell(c.strip()) for c in row.split("|")] for row in body.split(" ;; ")]
                assert all(len(r) == len(head) for r in rows), [r for r in rows if len(r) != len(head)]
                chapter["sections"][-1]["blocks"].append(dict(type="table", head=head, rows=rows))
            elif kind == "L":
                heading, words = body.split(": ", 1)
                vi, en = heading.split("/", 1)
                items = [three(re.sub(r"\*([cmf])(?==)", lambda m: "" if m[1] == "c" else f" ({m[1]})", w)) for w in words.split("; ")]
                chapter["sections"][-1]["blocks"].append(dict(type="list", title=dict(vi=vi, en=en), items=items))
            elif kind == "D":
                chapter["sections"][-1]["blocks"].append(dict(type="dialogue", title=three(body), lines=[]))
            else:
                section = exercise(kind, body, rng)
                same = [e for e in chapter["exercises"] if e["kind"] == section["kind"]]
                if not same:
                    chapter["exercises"].append(section)
                    continue
                assert "replies" not in section, "second matching exercise"
                for item in section["items"]:
                    item["id"] = f"{section['kind']}-{len(same[0]['items']) + 1}"
                    same[0]["items"].append(item)
        except Exception:
            print(name, line[:300], file=sys.stderr)
            raise
    assert sorted(c["number"] for c in chapters) == list(range(1, 39))
    chapters.sort(key=lambda c: (c["part"], c["number"]))
    for c in chapters:
        titles = [s["title"]["fr"] for s in c["sections"]]
        assert len(set(titles)) == len(titles) and len(c["exercises"]) >= 3, c["number"]
    return chapters


def with_subject(form, person):
    """je becomes j' before a vowel."""
    if person == 0:
        return f"j'{form}" if form[0] in VOWELS else f"je {form}"
    return f"{PERSONS[person].split(',')[0]} {form}"


def simple_past(il):
    if il.endswith(("int",)) and il in ("vint", "tint"):
        s = il[:-3]
        return [s + e for e in ("ins", "ins", "int", "înmes", "întes", "inrent")]
    if il.endswith("a"):
        s = il[:-1]
        stem = {"commenç": "commenc"}.get(s, s[:-1] if s.endswith("ge") else s)
        return [s + "ai", s + "as", s + "a", s + "âmes", s + "âtes", stem + "èrent"]
    s, v = il[:-2], il[-2]
    hat = {"i": "î", "u": "û"}[v]
    return [s + v + "s", s + v + "s", il, s + hat + "mes", s + hat + "tes", s + v + "rent"]


def imperfect(stem):
    # g and c keep their soft sound before a: mangeais, commençais, mangions.
    soft = {"mange": "mang", "commenç": "commenc"}.get(stem, stem)
    return [stem + "ais", stem + "ais", stem + "ait", soft + "ions", soft + "iez", stem + "aient"]


def verbs():
    result = []
    for line in (HERE / "verbs.txt").read_text("utf8").split("\n"):
        if not line or line[0] == "#":
            continue
        fr, vi, en, present, future, past, aux, il, subj, imperative, stem = line.split("|")
        present = present.split()
        stem = stem or present[3][:-3]
        imp = imperfect(stem)
        they = present[5][:-3]
        subj = subj.split() or [they + "e", they + "es", they + "e", imp[3], imp[4], they + "ent"]
        if not imperative:
            tu = present[1][:-1] if present[1].endswith("es") else present[1]
            imperative = f"{tu} {present[3]} {present[4]}"
        helper = dict(avoir="ai as a avons avez ont", être="suis es est sommes êtes sont")[aux].split()
        ends = ["", "", "", "", "", ""]
        if aux == "être":
            ends = ["(e)", "(e)", "(e)", "(e)s", "(e)(s)", "(e)s"]
        columns = {
            "Présent": present,
            "Imparfait": imp,
            "Passé composé": [f"{h} {past}{e}" for h, e in zip(helper, ends)],
            "Futur": [future + e for e in ("ai", "as", "a", "ons", "ez", "ont")],
            "Conditionnel": [future + e for e in ("ais", "ais", "ait", "ions", "iez", "aient")],
            "Subjonctif": subj,
            "Passé simple": simple_past(il),
        }
        assert all(len(c) == 6 for c in columns.values()), line
        head = [dict(vi="Ngôi", en="Person"), *columns]
        rows = [["je, j'" if p == 0 else PERSONS[p], *(c[p] for c in columns.values())] for p in range(6)]
        participle = {"être": "étant", "avoir": "ayant", "savoir": "sachant"}.get(fr, stem + "ant")
        result.append(dict(fr=fr, vi=vi, en=en, aux=aux, past=past, present=participle,
                           imperative=None if imperative == "-" else imperative.split(), table=dict(type="table", head=head, rows=rows)))
    return sorted(result, key=lambda v: "".join(dict(zip("éêâîô", "eeaio")).get(c, c) for c in v["fr"]))


data = dict(chapters=book(), verbs=verbs())
path = OUT / "grammar" / "complete-french.json"
path.parent.mkdir(exist_ok=True)
path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", "utf8")
c = data["chapters"]
print("chapters", len(c), "sections", sum(len(x["sections"]) for x in c), "blocks", sum(len(s["blocks"]) for x in c for s in x["sections"]),
      "questions", sum(len(e["items"]) for x in c for e in x["exercises"]), "verbs", len(data["verbs"]), "bytes", path.stat().st_size)
