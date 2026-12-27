"use client";

import Link from "next/link";
import FlashcardDeck from "@/components/flashcards/flashcard-deck";
import { useFlashcardLabels } from "@/lib/i18n/flashcard-labels";

export function lessonName(lesson, label) {
  const name = label(lesson.kind === "extra" ? "extra" : "lesson");
  return `${name} ${lesson.number}`;
}

export function lessonHref(level, lesson) {
  return `/conversations/hsk/${level}?lesson=${lesson.conversationId}`;
}

export default function LessonDeckView({ level, deck }) {
  const label = useFlashcardLabels();
  const { next } = deck;
  const finishLinks = [];
  if (next) {
    finishLinks.push({
      href: `/flashcards/hsk/${level}/lesson/${next.slug}`,
      label: `${label("nextLesson")}: ${lessonName(next, label)}`,
    });
  }
  if (deck.conversationId) {
    finishLinks.push({
      href: lessonHref(level, deck),
      label: label("openLesson"),
    });
  }
  finishLinks.push({
    href: `/flashcards/hsk/${level}`,
    label: label("backToLessons", { n: level }),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-12" data-no-static-translate>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <Link
            href={`/flashcards/hsk/${level}`}
            className="text-sm font-bold text-teal-800 hover:underline"
          >
            ← {label("backToLessons", { n: level })}
          </Link>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
            {deck.title ? (
              <span lang="zh-Hans" className="hanzi-display font-normal">
                {deck.title.zh}
              </span>
            ) : (
              lessonName(deck, label)
            )}
          </h1>
          <p className="mt-1 text-slate-600">
            {deck.title
              ? `${lessonName(deck, label)}: ${deck.title.en}`
              : label("extraText")}
          </p>
        </div>
        {deck.conversationId ? (
          <Link
            href={lessonHref(level, deck)}
            className="inline-flex min-h-10 items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition hover:border-slate-400"
          >
            {label("openLesson")}
          </Link>
        ) : null}
      </header>
      <FlashcardDeck words={deck.cards} finishLinks={finishLinks} />
    </div>
  );
}
