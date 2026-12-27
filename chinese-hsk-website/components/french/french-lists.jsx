"use client";

import Link from "next/link";
import FrenchWords, {
  useFrenchLearned,
} from "@/components/french/french-words";
import { PageHero } from "@/components/ui/level-hero";
import { useFrenchLabels } from "@/lib/i18n/french-labels";
import { useStudyLabels } from "@/lib/i18n/study-labels";

const TILE =
  "group flex h-full flex-col rounded-3xl border-2 border-slate-200 bg-white p-5 transition hover:border-teal-300 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700";

const unitPath = (section, lesson) =>
  `/french/${section}/${lesson.level.toLowerCase()}/${lesson.number}`;

const countLearned = (lesson, isLearned) =>
  lesson.wordIds.filter((id) => isLearned({ id })).length;

const isDone = (progress, lesson) =>
  progress.completedConversations.includes(lesson.id);

// The units of one level, for the textbook, flashcard and dialogue sections.
export function FrenchUnits({ section, lessons, bookTitle }) {
  const { label, meaning } = useFrenchLabels();
  const { progress, isLearned } = useFrenchLearned();

  return (
    <section>
      <h2 className="text-2xl font-black text-slate-950">{bookTitle}</h2>
      <p className="mt-1 font-medium text-slate-700">
        {label("book", { title: bookTitle })}
      </p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2">
        {lessons.map((lesson) => (
          <li key={lesson.number}>
            <Link
              href={
                section === "conversations"
                  ? `${unitPath("courses", lesson)}?step=dialogues`
                  : unitPath(section, lesson)
              }
              className={TILE}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-teal-800">
                  {label("unit", { n: lesson.number })}
                </span>
                {isDone(progress, lesson) ? (
                  <span className="text-sm font-black text-teal-800">
                    {label("done")}
                  </span>
                ) : null}
              </span>
              <span
                lang="fr"
                className="text-xl font-black leading-tight text-slate-950"
              >
                {lesson.title.fr}
              </span>
              <span className="text-slate-700">{meaning(lesson.title)}</span>
              {section === "courses" ? (
                <span className="mt-2 text-sm font-medium text-slate-600">
                  {label("counts", {
                    words: lesson.wordIds.length,
                    dialogues: lesson.dialogues.length,
                    questions: lesson.questionCount,
                  })}
                </span>
              ) : null}
              {section === "flashcards" ? (
                <span className="mt-2 text-sm font-medium text-slate-600">
                  {label("learned", {
                    n: countLearned(lesson, isLearned),
                    m: lesson.wordIds.length,
                  })}
                </span>
              ) : null}
              {section === "conversations"
                ? lesson.dialogues.map((dialogue) => (
                    <span
                      key={dialogue.fr}
                      lang="fr"
                      className="mt-1 text-sm font-medium text-slate-600"
                    >
                      {dialogue.fr}
                    </span>
                  ))
                : null}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Every word of one level. Units stay closed until they are opened.
export function FrenchVocabulary({ lessons }) {
  const { label, meaning } = useFrenchLabels();
  return (
    <div className="space-y-3">
      {lessons.map((lesson) => (
        <details
          key={lesson.number}
          className="rounded-3xl border-2 border-slate-200 bg-white"
        >
          <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-x-4 rounded-3xl p-5 focus-visible:outline-3 focus-visible:outline-teal-700">
            <span className="text-lg font-black text-slate-950">
              {lesson.number}. <span lang="fr">{lesson.title.fr}</span>
              <span className="ms-2 font-medium text-slate-700">
                {meaning(lesson.title)}
              </span>
            </span>
            <span className="text-sm font-bold text-slate-600">
              {label("wordCount", {
                n: lesson.wordGroups.reduce(
                  (sum, group) => sum + group.words.length,
                  0,
                ),
              })}
            </span>
          </summary>
          <div className="px-5 pb-5">
            <FrenchWords groups={lesson.wordGroups} />
          </div>
        </details>
      ))}
    </div>
  );
}

export function FrenchDashboard({ lessons }) {
  const { label } = useFrenchLabels();
  const studyLabel = useStudyLabels();
  const { progress, isLearned } = useFrenchLearned();
  const upNext = lessons.find((lesson) => !isDone(progress, lesson));
  const levels = [...new Set(lessons.map((lesson) => lesson.level))];

  return (
    <div className="space-y-6 pb-8" data-no-static-translate>
      <PageHero
        title={studyLabel("fr")}
        text={studyLabel("frText")}
        mascot="croissant"
      >
        {upNext ? (
          <Link
            href={unitPath("courses", upNext)}
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-teal-700 px-6 font-black text-white hover:bg-teal-800"
          >
            {label("continueUnit", {
              n: upNext.number,
              level: upNext.level,
            })}
          </Link>
        ) : null}
      </PageHero>
      <ul className="grid gap-4 sm:grid-cols-2">
        {levels.map((level) => {
          const units = lessons.filter((lesson) => lesson.level === level);
          const total = units.reduce((sum, u) => sum + u.wordIds.length, 0);
          const known = units.reduce(
            (sum, unit) => sum + countLearned(unit, isLearned),
            0,
          );
          return (
            <li key={level}>
              <Link
                href={`/french/courses/${level.toLowerCase()}`}
                className={TILE}
              >
                <span className="text-3xl font-black text-slate-950">
                  {level}
                </span>
                <span className="mt-1 font-semibold text-slate-700">
                  {label("unitsDone", {
                    n: units.filter((unit) => isDone(progress, unit)).length,
                    m: units.length,
                  })}
                </span>
                <span className="font-semibold text-slate-700">
                  {label("learned", { n: known, m: total })}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-3 block h-3 overflow-hidden rounded-full bg-slate-100"
                >
                  <span
                    className="block h-full rounded-full bg-teal-700"
                    style={{ width: `${total ? (known / total) * 100 : 0}%` }}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
