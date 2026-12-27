"use client";

import Link from "next/link";
import FlashcardDeck from "@/components/flashcards/flashcard-deck";
import { useCourseLabels } from "@/lib/i18n/course-labels";

export default function CourseDeckView({ book, summary, cards, next }) {
  const label = useCourseLabels();
  const lessonHref = `/courses/${book.id}/${summary.number}`;
  const finishLinks = [{ href: lessonHref, label: label("backToLesson") }];
  if (next) {
    finishLinks.push({
      href: `/courses/${book.id}/${next.number}`,
      label: label("nextLesson", { name: next.zh }),
    });
  }
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-12" data-no-static-translate>
      <header>
        <Link
          href={lessonHref}
          className="font-bold text-teal-800 hover:underline"
        >
          ← {label("backToLesson")}
        </Link>
        <h1
          lang="zh-Hans"
          className="hanzi-display mt-2 text-2xl text-slate-950 sm:text-3xl"
        >
          {summary.zh}
        </h1>
        <p className="mt-1 text-slate-700">
          {label("lesson", { n: summary.number })}: {summary.en}
        </p>
      </header>
      <FlashcardDeck words={cards} finishLinks={finishLinks} />
    </div>
  );
}
