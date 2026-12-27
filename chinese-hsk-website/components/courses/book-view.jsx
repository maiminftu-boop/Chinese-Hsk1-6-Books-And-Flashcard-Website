"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProgressBar } from "@/components/ui/card";
import { LevelHero } from "@/components/ui/level-hero";
import { Mascot } from "@/components/ui/mascot";
import { boyaName, useCourseLabels } from "@/lib/i18n/course-labels";
import { usePersistentProgress } from "@/lib/progress/use-progress";

export default function BookView({ book }) {
  const label = useCourseLabels();
  const { progress } = usePersistentProgress();
  // Coming from the conversation or flashcard page, lessons open at that part.
  const [step, setStep] = useState("");
  useEffect(() => {
    setStep(new URLSearchParams(window.location.search).get("step") || "");
  }, []);
  const lessonLink = (number) => {
    const base = `/courses/${book.id}/${number}`;
    if (step === "flashcards" && book.track === "boya")
      return `${base}/flashcards`;
    return step === "reading" ? `${base}?step=reading` : base;
  };
  const doneIds = new Set(progress.completedConversations);
  const done = book.lessons.filter((lesson) => doneIds.has(lesson.id)).length;
  const nextId = book.lessons.find((lesson) => !doneIds.has(lesson.id))?.id;
  const name = boyaName(label, book);
  const volumes = [...new Set(book.lessons.map((lesson) => lesson.volume))];

  return (
    <div className="space-y-8 pb-10" data-no-static-translate>
      <Link
        href={`/courses?track=${book.track}`}
        className="inline-block font-bold text-teal-800 hover:underline"
      >
        ← {label("allBooks")}
      </Link>
      <LevelHero
        level={book.mascot}
        title={
          name ? (
            `Boya ${name}`
          ) : (
            <span lang="zh-Hans" className="hanzi-display font-normal">
              {book.zh}
            </span>
          )
        }
        text={
          name ? (
            <>
              <span lang="zh-Hans" className="hanzi-display block text-xl">
                {book.zh}
              </span>
              {label(`${book.shelf}Level`)}
            </>
          ) : (
            label(book.shelf)
          )
        }
      >
        <div className="mt-5 max-w-sm">
          <p className="mb-2 font-bold text-slate-900">
            {label("lessonsDone", { n: done, m: book.lessons.length })}
          </p>
          <ProgressBar value={(done / book.lessons.length) * 100} />
        </div>
      </LevelHero>

      {book.plannedLessons > book.lessons.length ? (
        <p className="rounded-3xl bg-amber-100 px-5 py-4 font-semibold text-amber-950">
          {label("moreComing", {
            n: book.lessons.length,
            m: book.plannedLessons,
          })}
        </p>
      ) : null}

      {volumes.map((volume) => (
        <section key={volume || "all"}>
          {volumes.length > 1 ? (
            <h2
              lang="zh-Hans"
              className="hanzi-display mb-4 text-2xl text-slate-950"
            >
              {volume}
            </h2>
          ) : null}
          <ol className="grid gap-3 lg:grid-cols-2">
            {book.lessons
              .filter((lesson) => lesson.volume === volume)
              .map((lesson) => {
                const isDone = doneIds.has(lesson.id);
                const isNext = lesson.id === nextId;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={lessonLink(lesson.number)}
                      className={`group flex h-full items-center gap-4 rounded-3xl border-2 bg-white p-4 transition hover:border-teal-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                        isNext ? "border-teal-700" : "border-slate-200"
                      }`}
                    >
                      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-slate-100 text-xl font-black text-slate-950">
                        {isDone ? (
                          <Mascot
                            level={book.mascot}
                            mood="cheer"
                            className="size-12"
                          />
                        ) : (
                          lesson.number
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          lang="zh-Hans"
                          className="hanzi-display block text-xl leading-snug text-slate-950"
                        >
                          {lesson.zh}
                        </span>
                        <span className="block leading-snug text-slate-700">
                          {lesson.en}
                        </span>
                        <span className="block text-sm font-semibold text-slate-600">
                          {label("lesson", { n: lesson.number })},{" "}
                          {label("wordCount", { n: lesson.wordCount })}
                          {isDone ? `, ${label("done").toLowerCase()}` : ""}
                        </span>
                      </span>
                      {isNext ? (
                        <span className="hidden shrink-0 rounded-full bg-teal-700 px-4 py-2 text-sm font-black text-white sm:inline">
                          {label("upNext")}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
