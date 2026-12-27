import viteEtBien1 from "@/source-data/french/vite-et-bien-1.json";

// Built by scripts/french/build.py. Learned words are saved as "fr:id".
export const FRENCH_LEVEL = "fr";

export const FRENCH_BOOK = { id: "vite-et-bien-1", title: "Vite et bien 1" };

export const frenchLessonId = (number) => `fr-vb1-${number}`;

export const getFrenchLessons = (level) =>
  viteEtBien1.filter((lesson) => lesson.level === level);

export const getFrenchLesson = (level, number) =>
  getFrenchLessons(level).find((lesson) => String(lesson.number) === number) ||
  null;

export const getFrenchWords = (lesson) =>
  lesson.wordGroups.flatMap((group) => group.words);

export const summarizeFrenchLesson = (lesson) => ({
  id: frenchLessonId(lesson.number),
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

export const getFrenchSummaries = () => viteEtBien1.map(summarizeFrenchLesson);
