"use client";

import { useState } from "react";
import AudioButton from "@/components/audio/audio-button";
import { useLanguage } from "@/components/language/language-provider";
import { Mascot } from "@/components/ui/mascot";

const LABELS = {
  grammar: { en: "Grammar", vi: "Ngữ pháp" },
  practice: { en: "Practice", vi: "Bài tập" },
  text: { en: "Understand the texts", vi: "Hiểu bài khóa" },
  words: { en: "Choose the right word", vi: "Chọn từ điền vào chỗ trống" },
  grammarQuiz: { en: "Use the grammar", vi: "Vận dụng ngữ pháp" },
  scene: { en: "Text", vi: "Bài khóa" },
  book: { en: "Textbook p.", vi: "Sách tr." },
  correct: { en: "Correct", vi: "Đúng" },
  wrong: { en: "Not quite", vi: "Chưa đúng" },
  retry: { en: "Try again", vi: "Làm lại" },
};

function useLabel() {
  const { lang } = useLanguage();
  return (key) => LABELS[key][lang] || LABELS[key].en;
}

const headingClass = "text-sm font-black text-slate-700";

export function GrammarNotes({ notes = [], playbackRate = 1 }) {
  const label = useLabel();
  if (!notes.length) return null;
  return (
    <section className="border-t border-slate-200 pt-5">
      <h3 className={headingClass}>{label("grammar")}</h3>
      <ol className="mt-3 space-y-6">
        {notes.map((note, index) => (
          <li key={note.point}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-lg font-black leading-7 text-slate-950">
                {index + 1}. {note.point}
              </h4>
              {note.bookPage ? (
                <span className="text-xs font-semibold text-slate-500">
                  {label("book")} {note.bookPage}
                </span>
              ) : null}
            </div>
            {note.pattern ? (
              <p className="mt-2 rounded-lg bg-teal-50 px-3 py-2 text-sm font-bold text-teal-950">
                {note.pattern}
              </p>
            ) : null}
            <p className="mt-2 max-w-[42rem] text-sm leading-6 text-slate-700">
              {note.explanation}
            </p>
            <ul className="mt-3 space-y-3">
              {(note.examples || []).map((example) => (
                <li
                  key={example.hanzi}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p
                      lang="zh-Hans"
                      className="text-lg font-bold leading-7 text-slate-950"
                    >
                      {example.hanzi}
                    </p>
                    <p className="text-sm font-semibold text-teal-800">
                      {example.pinyin}
                    </p>
                    <p className="text-sm text-slate-600">{example.en}</p>
                  </div>
                  <AudioButton
                    text={example.hanzi}
                    playbackRate={playbackRate}
                  />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LessonQuiz({ questions = [] }) {
  const label = useLabel();
  const [answers, setAnswers] = useState({});
  if (!questions.length) return null;

  const answered = Object.keys(answers).length;
  const score = questions.filter(
    (question) => answers[question.id] === question.answerIndex,
  ).length;
  const sections = [
    ["text", label("text")],
    ["words", label("words")],
    ["grammar", label("grammarQuiz")],
  ];

  return (
    <section className="border-t border-slate-200 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className={headingClass}>{label("practice")}</h3>
        <div className="flex items-center gap-3">
          <span
            aria-live="polite"
            className="font-mono text-sm font-bold text-slate-700"
          >
            {score}/{questions.length}
          </span>
          {answered ? (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {label("retry")}
            </button>
          ) : null}
        </div>
      </div>
      {sections.map(([section, title]) => {
        const items = questions.filter((item) => item.section === section);
        if (!items.length) return null;
        return (
          <div key={section} className="mt-5">
            <h4 className="text-base font-black text-slate-950">{title}</h4>
            <ol className="mt-3 space-y-5">
              {items.map((item, index) => {
                const chosen = answers[item.id];
                const done = chosen !== undefined;
                return (
                  <li key={item.id}>
                    <p
                      lang="zh-Hans"
                      className="text-lg font-bold leading-7 text-slate-900"
                    >
                      {index + 1}. {item.question}
                      {item.sceneId ? (
                        <span className="ms-2 text-xs font-semibold text-slate-500">
                          {label("scene")} {item.sceneId}
                        </span>
                      ) : null}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.options.map((option, optionIndex) => {
                        let tone =
                          "border-slate-200 bg-white text-slate-800 hover:border-teal-300";
                        if (done && optionIndex === item.answerIndex)
                          tone = "border-teal-600 bg-teal-50 text-teal-950";
                        else if (done && optionIndex === chosen)
                          tone = "border-red-400 bg-red-50 text-red-900";
                        else if (done)
                          tone = "border-slate-200 bg-white text-slate-500";
                        return (
                          <button
                            key={option}
                            type="button"
                            lang="zh-Hans"
                            disabled={done}
                            onClick={() =>
                              setAnswers((current) => ({
                                ...current,
                                [item.id]: optionIndex,
                              }))
                            }
                            className={`rounded-2xl border-2 px-4 py-2 text-start text-base font-semibold ${tone}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    {done ? (
                      <div className="mt-2 flex items-center gap-2 text-sm leading-6 text-slate-700">
                        <Mascot
                          level={1}
                          mood={chosen === item.answerIndex ? "cheer" : "think"}
                          className="size-10"
                        />
                        <p>
                          <strong>
                            {chosen === item.answerIndex
                              ? label("correct")
                              : label("wrong")}
                            .
                          </strong>{" "}
                          {item.explanation}
                        </p>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </section>
  );
}
