"use client";

import Link from "next/link";
import { lessonName } from "@/components/flashcards/lesson-deck-view";
import { useFlashcardLabels } from "@/lib/i18n/flashcard-labels";
import { usePersistentProgress } from "@/lib/progress/use-progress";
import { getWordStats, hasWord, isDue } from "@/lib/progress/words";

export default function LevelDecksView({
  level,
  lessons = [],
  units = [],
  wordCount,
}) {
  const label = useFlashcardLabels();
  const { progress } = usePersistentProgress();
  const learnedSet = new Set(progress.learnedWords);
  const count = (ids) => ({
    learned: ids.filter((id) => hasWord(learnedSet, { id }, level)).length,
    due: ids.filter((id) =>
      isDue(getWordStats(progress.wordStats, { id }, level)),
    ).length,
    total: ids.length,
  });
  const byKind = (kind) => lessons.filter((lesson) => lesson.kind === kind);
  const complete = level === 3 || level === 4;
  const sections = [
    {
      kind: "lesson",
      title: label("byLesson"),
      text: label(complete ? "byLessonText" : "byLessonPartial"),
    },
    { kind: "standard", title: label("standard") },
    { kind: "extra", title: label("extra"), text: label("extraText") },
  ].filter(({ kind }) => byKind(kind).length);

  return (
    <div className="space-y-12 pb-12" data-no-static-translate>
      {sections.map(({ kind, title, text }) => (
        <Section key={kind} title={title} text={text}>
          {byKind(kind).map((lesson) => (
            <DeckLink
              key={lesson.slug}
              href={`/flashcards/hsk/${level}/lesson/${lesson.slug}`}
              name={lessonName(lesson, label)}
              hanzi={lesson.title?.zh || lesson.preview.join("  ")}
              note={lesson.title?.en}
              count={count(lesson.wordIds)}
              label={label}
            />
          ))}
        </Section>
      ))}
      <Section
        title={label("byGroup")}
        text={label("byGroupText")}
        action={
          <Link
            href={`/flashcards/hsk/${level}?deck=all`}
            className="text-sm font-bold text-teal-800 hover:underline"
          >
            {label("studyAll", { n: wordCount })}
          </Link>
        }
      >
        {units.map((unit) => (
          <DeckLink
            key={unit.id}
            href={`/flashcards/hsk/${level}/unit/${unit.id}`}
            name={`${label("wordsRange")} ${unit.start}–${unit.end}`}
            count={count(unit.wordIds)}
            label={label}
          />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, text, action, children }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
            {title}
          </h2>
          {text ? <p className="mt-1 text-slate-600">{text}</p> : null}
        </div>
        {action}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
    </section>
  );
}

function DeckLink({ href, name, hanzi, note, count, label }) {
  const percent = count.total ? (count.learned / count.total) * 100 : 0;
  return (
    <li>
      <Link
        href={href}
        className="flex h-full flex-col rounded-3xl border-2 border-slate-200 bg-white p-4 transition hover:border-teal-500"
      >
        <span className="flex items-center justify-between gap-2 text-sm font-bold text-slate-500">
          {name}
          {count.due ? (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-950">
              {label("dueCount", { n: count.due })}
            </span>
          ) : null}
        </span>
        {hanzi ? (
          <span
            lang="zh-Hans"
            className="hanzi-display mt-1 text-xl leading-snug text-slate-950"
          >
            {hanzi}
          </span>
        ) : null}
        {note ? (
          <span className="mt-0.5 text-sm text-slate-600">{note}</span>
        ) : null}
        <span className="mt-auto pt-4">
          <span className="block h-1.5 overflow-hidden rounded-full bg-slate-100">
            <span
              className="block h-full rounded-full bg-teal-600"
              style={{ width: `${percent}%` }}
            />
          </span>
          <span className="mt-1.5 block text-xs font-bold tabular-nums text-slate-500">
            {label("learnedOf", { n: count.learned, m: count.total })}
          </span>
        </span>
      </Link>
    </li>
  );
}
