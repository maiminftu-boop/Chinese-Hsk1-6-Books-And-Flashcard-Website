import { notFound } from "next/navigation";
import FrenchDeck from "@/components/french/french-deck";
import {
  GrammarChapter,
  GrammarContents,
  GrammarShelf,
  GrammarVerbs,
} from "@/components/french/french-grammar";
import FrenchLesson from "@/components/french/french-lesson";
import {
  FrenchUnits,
  FrenchVocabulary,
} from "@/components/french/french-lists";
import LevelSection from "@/components/study/level-section";
import {
  getFrenchLesson,
  getFrenchLessons,
  getFrenchSummaries,
  getFrenchWords,
  getNextFrenchLesson,
} from "@/lib/data/french";
import {
  getGrammarBook,
  getGrammarBooks,
  getGrammarChapter,
  summarizeGrammarBook,
} from "@/lib/data/french-grammar";
import { getStudyLanguage } from "@/lib/data/study-languages";

const french = getStudyLanguage("fr");
// Sections where one unit has a page of its own.
const UNIT_SECTIONS = ["courses", "flashcards"];

export const dynamicParams = false;

export function generateStaticParams() {
  const grammar = getGrammarBooks().flatMap(({ slug, chapters }) =>
    [
      [slug],
      [slug, "verbs"],
      ...chapters.map(({ number }) => [slug, String(number)]),
    ].map((level) => ({ section: "grammar", level })),
  );
  const pages = Object.keys(french.sections).flatMap((section) => {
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
  return [...pages, ...grammar];
}

// The shelf, a book, one of its chapters or its verb tables.
function GrammarPage({ path: [slug, page] }) {
  if (!slug) {
    return (
      <LevelSection languageId="fr" section="grammar" level={null}>
        <GrammarShelf books={getGrammarBooks().map(summarizeGrammarBook)} />
      </LevelSection>
    );
  }
  const book = getGrammarBook(slug);
  if (!book) notFound();
  if (!page) return <GrammarContents book={summarizeGrammarBook(book)} />;
  const link = { slug: book.slug, title: book.title };
  if (page === "verbs") return <GrammarVerbs book={link} verbs={book.verbs} />;
  const found = getGrammarChapter(book, page);
  if (!found) notFound();
  return <GrammarChapter book={link} {...found} />;
}

export default async function FrenchSectionPage({ params }) {
  const { section, level: path = [] } = await params;
  if (!french.sections[section]) notFound();
  if (section === "grammar") return <GrammarPage path={path} />;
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
    const next = getNextFrenchLesson(lesson.id);
    return (
      <FrenchLesson
        lesson={lesson}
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
        bookTitle={lessons[0].bookTitle}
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
