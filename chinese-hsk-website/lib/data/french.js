import editoB1 from "@/source-data/french/edito-b1.json";
import editoB2 from "@/source-data/french/edito-b2.json";
import viteEtBien1 from "@/source-data/french/vite-et-bien-1.json";

// Built by scripts/french/build.py. Learned words are saved as "fr:id".
export const FRENCH_LEVEL = "fr";

// In the order they are studied. `code` is part of the saved progress ids.
const BOOKS = [
  { code: "vb1", title: "Vite et bien 1", lessons: viteEtBien1 },
  { code: "edito-b1", title: "Édito B1", lessons: editoB1 },
  { code: "edito-b2", title: "Édito B2", lessons: editoB2 },
];

const LESSONS = BOOKS.flatMap(({ code, title, lessons }) =>
  lessons.map((lesson) => ({
    ...lesson,
    id: `fr-${code}-${lesson.number}`,
    bookTitle: title,
  })),
);

export const getFrenchLessons = (level) =>
  LESSONS.filter((lesson) => lesson.level === level);

export const getNextFrenchLesson = (id) =>
  LESSONS[LESSONS.findIndex((lesson) => lesson.id === id) + 1] || null;

export const getFrenchLesson = (level, number) =>
  getFrenchLessons(level).find((lesson) => String(lesson.number) === number) ||
  null;

export const getFrenchWords = (lesson) =>
  lesson.wordGroups.flatMap((group) => group.words);

export const summarizeFrenchLesson = (lesson) => ({
  id: lesson.id,
  bookTitle: lesson.bookTitle,
  number: lesson.number,
  level: lesson.level,
  title: lesson.title,
  wordIds: getFrenchWords(lesson).map((word) => word.id),
  dialogues: lesson.dialogues.map((dialogue) => dialogue.title),
  questionCount: lesson.exercises.reduce(
    (sum, section) => sum + section.items.length,
    0,
  ),
});

export const getFrenchSummaries = () => LESSONS.map(summarizeFrenchLesson);
