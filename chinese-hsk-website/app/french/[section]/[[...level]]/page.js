import { notFound } from "next/navigation";
import FrenchDeck from "@/components/french/french-deck";
import FrenchLesson from "@/components/french/french-lesson";
import {
  FrenchUnits,
  FrenchVocabulary,
} from "@/components/french/french-lists";
import LevelSection from "@/components/study/level-section";
import {
  FRENCH_BOOK,
  frenchLessonId,
  getFrenchLesson,
  getFrenchLessons,
  getFrenchSummaries,
  getFrenchWords,
} from "@/lib/data/french";
import { getStudyLanguage } from "@/lib/data/study-languages";

const french = getStudyLanguage("fr");
// Sections where one unit has a page of its own.
const UNIT_SECTIONS = ["courses", "flashcards"];

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(french.sections).flatMap((section) => {
    const levels = french.unleveled.includes(section) ? [] : french.levels;
    return [
      { section, level: [] },
      ...levels.flatMap((level) => [
        { section, level: [level.toLowerCase()] },
        ...(UNIT_SECTIONS.includes(section)
          ? getFrenchLessons(level).map((lesson) => ({
              section,
              level: [level.toLowerCase(), String(lesson.number)],
            }))
          : []),
      ]),
    ];
  });
}

export default async function FrenchSectionPage({ params }) {
  const { section, level: path = [] } = await params;
  if (!french.sections[section]) notFound();
  const level = french.unleveled.includes(section)
    ? null
    : path[0]?.toUpperCase() || french.levels[0];

  if (path[1]) {
    const lesson = getFrenchLesson(level, path[1]);
    if (!lesson) notFound();
    if (section === "flashcards") {
      return (
        <FrenchDeck
          words={getFrenchWords(lesson)}
          title={lesson.title.fr}
          lessonHref={`/french/courses/${path[0]}/${lesson.number}`}
        />
      );
    }
    const summaries = getFrenchSummaries();
    const next = summaries.find((item) => item.number === lesson.number + 1);
    return (
      <FrenchLesson
        lesson={lesson}
        lessonId={frenchLessonId(lesson.number)}
        bookTitle={FRENCH_BOOK.title}
        next={
          next
            ? { number: next.number, level: next.level, title: next.title }
            : null
        }
      />
    );
  }

  const lessons = level ? getFrenchLessons(level) : [];
  let content = null;
  if (lessons.length && section === "vocabulary") {
    content = (
      <FrenchVocabulary
        lessons={lessons.map(({ number, title, wordGroups }) => ({
          number,
          title,
          wordGroups,
        }))}
      />
    );
  } else if (lessons.length) {
    content = (
      <FrenchUnits
        section={section}
        bookTitle={FRENCH_BOOK.title}
        lessons={getFrenchSummaries().filter((item) => item.level === level)}
      />
    );
  }
  return (
    <LevelSection languageId="fr" section={section} level={level}>
      {content}
    </LevelSection>
  );
}
