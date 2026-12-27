"use client";

import Link from "next/link";
import { Mascot, tea } from "@/components/ui/mascot";
import { boyaName, useCourseLabels } from "@/lib/i18n/course-labels";

// Boya books on the conversation and flashcard pages. `step` is the part of
// each lesson that opens: "reading" or "flashcards".
export default function BoyaShelf({ books, step }) {
  const label = useCourseLabels();
  const cards = step === "flashcards";
  if (!books.length) return null;
  return (
    <section className="space-y-5" data-no-static-translate>
      <div>
        <h2 className="text-3xl font-black text-slate-950">
          {label("boya")}{" "}
          <span lang="zh-Hans" className="hanzi-display font-normal">
            博雅汉语
          </span>
        </h2>
        <p className="mt-1 text-slate-700">
          {label(cards ? "boyaCardsText" : "boyaReadingText")}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <Link
            key={book.id}
            href={`/courses/${book.id}?step=${step}`}
            className="group flex items-center gap-4 rounded-[1.75rem] p-5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
            style={{ backgroundColor: tea.tint }}
          >
            <Mascot level="tea" className="hop-on-hover size-20 sm:size-24" />
            <span className="min-w-0">
              <span className="block text-2xl font-black leading-tight text-slate-950">
                {boyaName(label, book)}
              </span>
              <span
                lang="zh-Hans"
                className="hanzi-display block text-base text-slate-800"
              >
                {book.zh}
              </span>
              <span className="block text-sm text-slate-700">
                {label(`${book.shelf}Level`)}
              </span>
              <span className="block font-semibold text-slate-700">
                {cards
                  ? label("cardCount", { n: book.wordCount })
                  : label("lessonCount", { n: book.lessonCount })}
              </span>
              <span className="mt-3 inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-black text-teal-800">
                {label("openBook")}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
