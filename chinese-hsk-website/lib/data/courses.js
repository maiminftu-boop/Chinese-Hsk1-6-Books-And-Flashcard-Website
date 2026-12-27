// Every textbook the site follows. A book without `source` has no lessons yet:
// it is listed so learners can see what is coming, and it cannot be opened.
export const TRACKS = ["hsk", "boya"];

const newHsk = [1, 2, 3, 4].map((level) => ({
  id: `hsk-${level}`,
  track: "hsk",
  shelf: "new",
  zh: `新HSK教程${level}`,
  label: `HSK ${level}`,
  mascot: level,
  source: { level, curriculum: "hsk3" },
}));

const standardHsk = [1, 2, 3, 4, 5, 6].map((level) => ({
  id: `standard-${level}`,
  track: "hsk",
  shelf: "standard",
  zh: `HSK标准教程${level}`,
  label: `HSK ${level}`,
  mascot: level,
  source: level <= 2 ? { level, curriculum: "standard" } : null,
}));

// Books whose lessons are in source-data/boya.
const BOYA_READY = [
  "boya-starter-2",
  "boya-faster-1",
  "boya-faster-2",
  "boya-sprint-1",
  "boya-sprint-2",
  "boya-flying-1",
  "boya-flying-2",
];

// How many lessons the printed book has, shown while the rest are being written.
const BOYA_LESSONS = {
  "boya-starter-2": 25,
  "boya-faster-1": 16,
  "boya-faster-2": 16,
  "boya-sprint-1": 12,
  "boya-sprint-2": 10,
  "boya-flying-1": 10,
  "boya-flying-2": 10,
};

const boya = [
  ["starter", "初级起步篇", 2],
  ["faster", "准中级加速篇", 2],
  ["sprint", "中级冲刺篇", 2],
  ["flying", "高级飞翔篇", 3],
].flatMap(([shelf, zh, volumes]) =>
  Array.from({ length: volumes }, (_, index) => {
    return {
      id: `boya-${shelf}-${index + 1}`,
      track: "boya",
      shelf,
      zh: `${zh} ${"I".repeat(index + 1)}`,
      volume: index + 1,
      mascot: "tea",
      plannedLessons: BOYA_LESSONS[`boya-${shelf}-${index + 1}`] || 0,
      source: BOYA_READY.includes(`boya-${shelf}-${index + 1}`)
        ? { curriculum: "boya" }
        : null,
    };
  }),
);

export const BOOKS = [...newHsk, ...standardHsk, ...boya];

export const getBook = (id) => BOOKS.find((book) => book.id === id) || null;
