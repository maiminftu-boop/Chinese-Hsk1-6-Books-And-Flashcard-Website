const toneMarks = /[\u0300\u0301\u0304\u030c]/g;

function syllables(pinyin = "") {
  return pinyin
    .toLowerCase()
    .split(/[^\p{L}\p{M}'’]+/u)
    .filter(Boolean);
}

const plain = (text) => text.normalize("NFD").replace(toneMarks, "");

// A one-character word such as 部 also appears inside longer words (全部), so
// its pinyin must stand on its own in the line.
function standsAlone(word, line) {
  const readings = String(word.pinyin || "")
    .toLowerCase()
    .split(/[/;,]/)
    .map((reading) => reading.trim())
    .filter(Boolean);
  const tokens = syllables(line.pinyin);
  return readings.some((reading) =>
    tokens.some(
      (token) =>
        token === reading ||
        (token.startsWith(reading) &&
          ["le", "zhe", "guo", "r"].includes(
            plain(token.slice(reading.length)),
          )),
    ),
  );
}

export function findLessonExample(word, dialogue = []) {
  const lines = dialogue.filter((line) => line.hanzi?.includes(word.hanzi));
  if (!lines.length) return null;
  const exact =
    [...word.hanzi].length === 1
      ? lines.filter((line) => standsAlone(word, line))
      : lines;
  const candidates = exact.length ? exact : lines;
  // Prefer a full sentence that is still short enough to read on a card.
  const best = [...candidates].sort(
    (a, b) => lengthPenalty(a.hanzi) - lengthPenalty(b.hanzi),
  )[0];
  return {
    hanzi: best.hanzi,
    pinyin: best.pinyin || "",
    en: best.translation?.en || "",
    ar: best.translation?.ar || "",
    fromLesson: true,
  };
}

function lengthPenalty(hanzi) {
  const length = hanzi.length;
  return length < 8 ? (8 - length) * 4 : length - 8;
}
