"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ConversationLesson from "@/components/conversations/conversation-lesson";
import {
  GrammarNotes,
  LessonQuiz,
} from "@/components/conversations/lesson-practice";
import CompletionToggle from "@/components/progress/completion-toggle";
import { Card } from "@/components/ui/card";
import { Mascot } from "@/components/ui/mascot";
import VocabularyList from "@/components/vocabulary/vocabulary-list";
import WorkbookLesson from "@/components/workbook/workbook-lesson";
import { boyaName, useCourseLabels } from "@/lib/i18n/course-labels";
import { saveLastLesson } from "@/lib/progress/last-lesson";

const plainSection = "[&>section]:border-0 [&>section]:pt-0";

export default function CourseLessonView({
  book,
  conversation,
  summary,
  words,
  workbook,
  next,
}) {
  const label = useCourseLabels();
  const topRef = useRef(null);
  const { level, curriculum } = book.source;
  // Only questions written for the textbook lessons can be marked.
  const questions = (conversation.comprehensionQuestions || []).filter(
    (question) => question.section,
  );
  const steps = [
    words.length ? "words" : null,
    "reading",
    conversation.grammarNotes?.length ? "grammar" : null,
    questions.length ? "practice" : null,
    workbook ? "workbook" : null,
  ].filter(Boolean);
  const [step, setStep] = useState(steps[0]);
  const name = boyaName(label, book);
  const nextStep = steps[steps.indexOf(step) + 1];

  // Links such as ?step=reading open the lesson at that part.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only on opening
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("step");
    if (steps.includes(asked)) setStep(asked);
  }, []);

  useEffect(() => {
    saveLastLesson({
      href: `/courses/${book.id}/${summary.number}`,
      book: book.zh,
      number: summary.number,
      title: summary.zh,
    });
  }, [book, summary]);

  const goTo = (name) => {
    setStep(name);
    topRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10" data-no-static-translate>
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <Link
            href={`/courses/${book.id}`}
            className="font-bold text-teal-800 hover:underline"
          >
            ← {label("allLessons")}
          </Link>
          <p className="mt-3 font-semibold text-slate-700">
            {name ? (
              `Boya ${name}`
            ) : (
              <span lang="zh-Hans">{summary.volume || book.zh}</span>
            )}
            , {label("lesson", { n: summary.number })}
          </p>
          <h1
            lang="zh-Hans"
            className="hanzi-display text-balance text-3xl leading-tight text-slate-950 sm:text-4xl"
          >
            {summary.zh}
          </h1>
          <p className="mt-1 text-slate-700">{summary.en}</p>
        </div>
        <Mascot level={book.mascot} className="size-20 sm:size-28" />
      </header>

      <nav
        ref={topRef}
        aria-label={label("steps")}
        className="scroll-mt-28 rounded-[1.5rem] border-2 border-slate-200 bg-white p-1.5"
      >
        <ol
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}
        >
          {steps.map((name, index) => (
            <li key={name}>
              <button
                type="button"
                aria-current={name === step ? "step" : undefined}
                onClick={() => setStep(name)}
                className={`flex min-h-12 w-full flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-sm font-black leading-tight transition sm:flex-row sm:gap-2 sm:text-base ${
                  name === step
                    ? "bg-teal-700 text-white"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{index + 1}</span>
                <span>{label(name)}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div hidden={step !== "words"} className="space-y-4">
        <Link
          href={
            curriculum === "boya"
              ? `/courses/${book.id}/${summary.number}/flashcards`
              : `/flashcards/hsk/${level}/lesson/${
                  curriculum === "hsk3" ? "" : "standard-"
                }${summary.number}`
          }
          className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-black text-white"
        >
          {label("flashcards", { n: words.length })}
        </Link>
        <VocabularyList words={words} level={level} />
      </div>
      <div hidden={step !== "reading"}>
        <ConversationLesson
          conversation={conversation}
          targetWords={words}
          textOnly
        />
      </div>
      <div hidden={step !== "grammar"}>
        <Card className={plainSection}>
          <GrammarNotes notes={conversation.grammarNotes} />
        </Card>
      </div>
      <div hidden={step !== "practice"}>
        <Card className={plainSection}>
          <LessonQuiz questions={questions} />
        </Card>
      </div>
      {workbook ? (
        <div hidden={step !== "workbook"}>
          <Card>
            <WorkbookLesson lessonId={conversation.id} workbook={workbook} />
          </Card>
        </div>
      ) : null}

      {nextStep ? (
        <button
          type="button"
          onClick={() => goTo(nextStep)}
          className="min-h-14 w-full rounded-3xl bg-teal-700 px-5 text-base font-black text-white transition hover:bg-teal-800"
        >
          {label("continueTo", { name: label(nextStep).toLowerCase() })}
        </button>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border-2 border-slate-200 bg-white p-6 text-center">
          <Mascot level={book.mascot} mood="cheer" className="size-24" />
          <p className="font-semibold text-slate-800">{label("finish")}</p>
          <CompletionToggle id={conversation.id} type="conversation" />
          {next ? (
            <Link
              href={`/courses/${book.id}/${next.number}`}
              className="font-bold text-teal-800 underline"
            >
              {label("nextLesson", { name: next.zh })}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
