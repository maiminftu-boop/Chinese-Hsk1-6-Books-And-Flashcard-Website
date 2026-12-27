"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AudioButton from "@/components/audio/audio-button";
import FrenchWords from "@/components/french/french-words";
import CompletionToggle from "@/components/progress/completion-toggle";
import { Card } from "@/components/ui/card";
import { Mascot } from "@/components/ui/mascot";
import WorkbookLesson from "@/components/workbook/workbook-lesson";
import { frenchAudio } from "@/lib/audio/french";
import { useFrenchLabels } from "@/lib/i18n/french-labels";

const STEPS = ["words", "dialogues", "grammar", "phrases", "exercises"];

export default function FrenchLesson({ lesson, next }) {
  const { label, meaning } = useFrenchLabels();
  const topRef = useRef(null);
  const [step, setStep] = useState(STEPS[0]);
  const [translated, setTranslated] = useState(true);
  const nextStep = STEPS[STEPS.indexOf(step) + 1];
  const path = `/french/courses/${lesson.level.toLowerCase()}`;
  const wordCount = lesson.wordGroups.reduce(
    (sum, group) => sum + group.words.length,
    0,
  );

  // Links such as ?step=dialogues open the lesson at that part.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("step");
    if (STEPS.includes(asked)) setStep(asked);
  }, []);

  const goTo = (name) => {
    setStep(name);
    topRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10" data-no-static-translate>
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <Link href={path} className="font-bold text-teal-800 hover:underline">
            ← {label("back")}
          </Link>
          <p className="mt-3 font-semibold text-slate-700">
            {lesson.bookTitle.includes(lesson.level)
              ? lesson.bookTitle
              : `${lesson.bookTitle}, ${lesson.level}`}
            , {label("unit", { n: lesson.number })}
          </p>
          <h1
            lang="fr"
            className="text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl"
          >
            {lesson.title.fr}
          </h1>
          <p className="mt-1 text-slate-700">{meaning(lesson.title)}</p>
        </div>
        <Mascot level="croissant" className="size-20 sm:size-28" />
      </header>

      <nav
        ref={topRef}
        aria-label={label("steps")}
        className="scroll-mt-28 rounded-[1.5rem] border-2 border-slate-200 bg-white p-1.5"
      >
        <ol className="grid grid-cols-3 gap-1 sm:grid-cols-5">
          {STEPS.map((name, index) => (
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
          href={`/french/flashcards/${lesson.level.toLowerCase()}/${lesson.number}`}
          className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-black text-white"
        >
          {label("study", { n: wordCount })}
        </Link>
        <Card>
          <FrenchWords groups={lesson.wordGroups} />
        </Card>
      </div>

      <div hidden={step !== "dialogues"} className="space-y-4">
        <button
          type="button"
          aria-pressed={translated}
          onClick={() => setTranslated(!translated)}
          className="min-h-11 rounded-full border-2 border-slate-200 bg-white px-5 text-sm font-bold text-slate-800 hover:border-teal-300"
        >
          {label(translated ? "hideTranslation" : "showTranslation")}
        </button>
        {lesson.dialogues.map((dialogue) => (
          <Card key={dialogue.title.fr}>
            <h2 lang="fr" className="text-2xl font-black text-slate-950">
              {dialogue.title.fr}
            </h2>
            {translated ? (
              <p className="text-slate-700">{meaning(dialogue.title)}</p>
            ) : null}
            <ol className="mt-4 space-y-4">
              {dialogue.lines.map((line) => (
                <li
                  key={line.fr}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p lang="fr" className="text-sm font-black text-teal-800">
                      {line.speaker}
                    </p>
                    <p lang="fr" className="text-lg leading-7 text-slate-950">
                      {line.fr}
                    </p>
                    {translated ? (
                      <p className="text-sm leading-6 text-slate-600">
                        {meaning(line)}
                      </p>
                    ) : null}
                  </div>
                  <AudioButton
                    src={frenchAudio(line)}
                    text={line.fr}
                    language="fr"
                  />
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>

      <div hidden={step !== "grammar"} className="space-y-4">
        {lesson.grammar.map((point) => (
          <Card key={point.title.fr}>
            <h2 lang="fr" className="text-2xl font-black text-slate-950">
              {point.title.fr}
            </h2>
            {meaning(point.title) !== point.title.fr ? (
              <p className="font-semibold text-teal-800">
                {meaning(point.title)}
              </p>
            ) : null}
            <ul className="mt-3 list-disc space-y-1 ps-5 leading-7 text-slate-800">
              {meaning(point).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <ul className="mt-4 space-y-3 border-t-2 border-slate-100 pt-4">
              {point.examples.map((example) => (
                <li key={example.fr}>
                  <p lang="fr" className="text-lg font-bold text-slate-950">
                    {example.fr}
                  </p>
                  <p className="text-slate-700">{meaning(example)}</p>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <div hidden={step !== "phrases"}>
        <Card>
          <ul className="space-y-4">
            {lesson.phrases.map((phrase) => (
              <li
                key={phrase.fr}
                className="flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p lang="fr" className="text-lg font-black text-slate-950">
                    {phrase.fr}
                  </p>
                  <p className="text-slate-700">{meaning(phrase)}</p>
                </div>
                <AudioButton
                  src={frenchAudio(phrase)}
                  text={phrase.fr}
                  language="fr"
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div hidden={step !== "exercises"}>
        <Card>
          <WorkbookLesson
            lessonId={lesson.id}
            workbook={{ sections: lesson.exercises }}
            textLang="fr"
          />
        </Card>
      </div>

      {nextStep ? (
        <button
          type="button"
          onClick={() => goTo(nextStep)}
          className="min-h-14 w-full rounded-3xl bg-teal-700 px-5 text-base font-black text-white transition hover:bg-teal-800"
        >
          {label("next", { name: label(nextStep).toLowerCase() })}
        </button>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border-2 border-slate-200 bg-white p-6 text-center">
          <Mascot level="croissant" mood="cheer" className="size-24" />
          <p className="font-semibold text-slate-800">{label("finish")}</p>
          <CompletionToggle id={lesson.id} type="conversation" />
          {next ? (
            <Link
              href={`/french/courses/${next.level.toLowerCase()}/${next.number}`}
              className="font-bold text-teal-800 underline"
            >
              {label("nextUnit", { name: next.title.fr })}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
