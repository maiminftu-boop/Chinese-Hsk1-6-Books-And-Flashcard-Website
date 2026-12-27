import faster1 from "@/source-data/boya/boya-faster-1.json";
import faster2 from "@/source-data/boya/boya-faster-2.json";
import flying1 from "@/source-data/boya/boya-flying-1.json";
import flying2 from "@/source-data/boya/boya-flying-2.json";
import sprint1 from "@/source-data/boya/boya-sprint-1.json";
import sprint2 from "@/source-data/boya/boya-sprint-2.json";
import starter2 from "@/source-data/boya/boya-starter-2.json";
import { BOOKS } from "./courses";

// Built by scripts/boya/build.py. A word that HSK also teaches with the same
// meaning keeps its HSK level and id, so progress is shared between books.
// The other words use the level "boya".
const files = {
  "boya-starter-2": starter2,
  "boya-faster-1": faster1,
  "boya-faster-2": faster2,
  "boya-sprint-1": sprint1,
  "boya-sprint-2": sprint2,
  "boya-flying-1": flying1,
  "boya-flying-2": flying2,
};

export const BOYA_LEVEL = "boya";

export function getBoyaLessons(bookId) {
  const file = files[bookId];
  if (!file) return [];
  return file.lessons.map((lesson) => ({
    ...lesson,
    curriculum: "boya",
    targetVocabularyIds: file.words
      .filter((word) => word.lesson === lesson.unitId)
      .map((word) => word.id),
  }));
}

export function getBoyaLessonWords(bookId, number) {
  return (files[bookId]?.words || []).filter(
    (word) => word.lesson === Number(number),
  );
}

export function getBoyaSummaries() {
  return BOOKS.filter((book) => files[book.id]).map((book) => ({
    id: book.id,
    track: book.track,
    shelf: book.shelf,
    volume: book.volume,
    zh: book.zh,
    lessonCount: files[book.id].lessons.length,
    wordCount: files[book.id].words.length,
  }));
}

export function getAllBoyaWords() {
  return Object.entries(files).flatMap(([bookId, file]) =>
    file.words.map((word) => ({ ...word, bookId })),
  );
}
