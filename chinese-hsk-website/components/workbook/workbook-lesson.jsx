"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useLanguage } from "@/components/language/language-provider";
import {
  isWorkbookAnswerRight,
  readWorkbook,
  saveWorkbook,
} from "@/lib/progress/workbook";

const LABELS = {
  intro: [
    "Written exercises that follow the sections of the printed workbook, from page {n}. The questions are new, and listening is not included.",
    "Bài tập viết theo đúng các phần trong sách workbook, từ trang {n}. Câu hỏi được soạn mới, chưa có phần nghe.",
  ],
  radical: [
    "Complete the character with the right radical",
    "Chọn bộ thủ để ghép thành chữ",
  ],
  similar: ["Similar characters", "Phân biệt chữ dễ nhầm"],
  "reading-aloud": [
    "Which reading does the character in 【】 have?",
    "Chữ trong 【】 đọc thế nào?",
  ],
  "topic-words": ["Fill in the topic words", "Điền từ theo chủ đề"],
  "key-words": ["Fill in the key words", "Điền từ trọng tâm của bài"],
  match: ["Match each line with a reply", "Nối câu với câu trả lời"],
  comprehension: ["Read and answer", "Đọc hiểu"],
  write: ["Write the character for the pinyin", "Viết chữ Hán theo pinyin"],
  order: ["Put the words in order", "Sắp xếp từ thành câu"],
  extra: ["One option is not used.", "Có một lựa chọn thừa."],
  check: ["Check", "Kiểm tra"],
  undo: ["Undo", "Xóa bước cuối"],
  correct: ["Correct", "Đúng"],
  answer: ["Answer", "Đáp án"],
  yours: ["You wrote", "Bạn viết"],
  retry: ["Do it again", "Làm lại từ đầu"],
  done: ["{n}/{m} done", "Đã làm {n}/{m}"],
  score: ["{n} correct", "Đúng {n}"],
  oneCharacter: ["One character", "Một chữ Hán"],
  "true-false": ["True or false?", "Đúng hay sai?"],
  "word-bank": ["Fill in the missing word", "Điền từ còn thiếu"],
  pairs: ["Match the words", "Nối từ với từ"],
  "write-form": ["Write the right form", "Viết dạng đúng của từ trong ngoặc"],
  choose: ["Choose the right answer", "Chọn đáp án đúng"],
  isTrue: ["True", "Đúng"],
  isFalse: ["False", "Sai"],
  typeAnswer: ["Your answer", "Câu trả lời"],
  accents: ["Accented letters", "Chữ có dấu"],
};

function useLabel() {
  const { lang } = useLanguage();
  return (key, values = {}) =>
    Object.entries(values).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, () => value),
      LABELS[key][lang === "vi" ? 1 : 0],
    );
}

// How answers are written in the language being practised: the space between
// words, and letters that are hard to find on some keyboards.
const WRITING = {
  "zh-Hans": { gap: "", letters: [] },
  fr: { gap: " ", letters: [..."éèêàâçùûîôœ"] },
};
const TextLang = createContext("zh-Hans");

const LETTERS = "ABCDEF";
const optionClass =
  "min-h-11 rounded-2xl border-2 px-4 py-2 text-start text-base font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal-700";
const actionClass =
  "min-h-11 rounded-full bg-teal-700 px-5 text-sm font-black text-white transition hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-600";

export default function WorkbookLesson({
  lessonId,
  workbook,
  textLang = "zh-Hans",
}) {
  const label = useLabel();
  const [answers, setAnswers] = useState({});
  const [round, setRound] = useState(0);

  useEffect(() => setAnswers(readWorkbook(lessonId)), [lessonId]);

  const update = (next) => {
    setAnswers(next);
    saveWorkbook(lessonId, next);
  };
  const items = workbook.sections.flatMap((section) => section.items);
  const isRight = (item) => isWorkbookAnswerRight(item, answers[item.id]);
  const done = items.filter((item) => answers[item.id] !== undefined).length;

  return (
    <TextLang value={textLang}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {textLang === "zh-Hans" ? (
            <p className="max-w-xl text-sm font-medium leading-6 text-slate-700">
              {label("intro", { n: workbook.bookPage })}
            </p>
          ) : null}
          <div className="flex items-center gap-3">
            <p aria-live="polite" className="text-sm font-black text-slate-900">
              {label("done", { n: done, m: items.length })}
              {done
                ? `, ${label("score", { n: items.filter(isRight).length }).toLowerCase()}`
                : ""}
            </p>
            {done ? (
              <button
                type="button"
                onClick={() => {
                  update({});
                  setRound((value) => value + 1);
                }}
                className="min-h-11 rounded-full border-2 border-slate-200 px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                {label("retry")}
              </button>
            ) : null}
          </div>
        </div>

        {workbook.sections.map((section, index) => {
          const answered = section.items.filter(
            (item) => answers[item.id] !== undefined,
          );
          return (
            <section
              key={section.kind}
              className="border-t-2 border-slate-200 pt-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-black text-slate-950">
                  {index + 1}. {label(section.kind)}
                </h3>
                <span className="shrink-0 text-sm font-bold text-slate-700">
                  {answered.filter(isRight).length}/{section.items.length}
                </span>
              </div>
              {[
                "topic-words",
                "key-words",
                "match",
                "word-bank",
                "pairs",
              ].includes(section.kind) ? (
                <p className="mt-1 text-sm font-medium text-slate-600">
                  {label("extra")}
                </p>
              ) : null}
              {section.replies ? (
                <ol
                  lang={textLang}
                  className="mt-3 grid gap-x-6 gap-y-1 rounded-2xl bg-slate-50 p-4 text-base text-slate-900 sm:grid-cols-2"
                >
                  {section.replies.map((reply, i) => (
                    <li key={reply}>
                      <strong>{LETTERS[i]}</strong> {reply}
                    </li>
                  ))}
                </ol>
              ) : null}
              <ol className="mt-4 space-y-6">
                {section.items.map((item, i) => (
                  <li key={`${item.id}-${round}`}>
                    <Question
                      item={item}
                      number={i + 1}
                      replies={section.replies}
                      answer={answers[item.id]}
                      onAnswer={(value) =>
                        update({ ...answers, [item.id]: value })
                      }
                    />
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </TextLang>
  );
}

function Question({ answer, item, number, onAnswer, replies }) {
  const label = useLabel();
  const done = answer !== undefined;
  const right = isWorkbookAnswerRight(item, answer);
  const textLang = useContext(TextLang);
  const options = item.truth
    ? [label("isTrue"), label("isFalse")]
    : item.options;
  const choices = replies ? replies.map((_, i) => LETTERS[i]) : options;

  let solution = null;
  if (item.words) solution = item.answers[0] + item.end;
  else if (item.answer) solution = item.answer;
  else if (replies)
    solution = `${LETTERS[item.answerIndex]} ${replies[item.answerIndex]}`;
  else if (item.character)
    solution = `${item.options[item.answerIndex]} + ${item.part} = ${item.character}`;
  else solution = options[item.answerIndex];

  return (
    <>
      {item.passage ? (
        <p
          lang={textLang}
          className="mb-3 rounded-2xl bg-slate-50 p-4 text-lg leading-8 text-slate-900"
        >
          {item.passage}
        </p>
      ) : null}
      <p className="text-lg font-bold leading-8 text-slate-950">
        {number}.{" "}
        {item.question ? <span lang={textLang}>{item.question}</span> : null}
        {item.hint ? (
          <span className="ms-2 font-semibold text-teal-800">
            ({item.hint})
          </span>
        ) : null}
        {item.pinyin ? (
          <span className="ms-2 font-semibold text-teal-800">
            {item.pinyin}
          </span>
        ) : null}
        {item.part ? (
          <span lang={textLang} className="ms-3 whitespace-nowrap">
            ? + {item.part}
          </span>
        ) : null}
      </p>
      {item.words ? (
        <WordOrder item={item} answer={answer} onAnswer={onAnswer} />
      ) : item.answer ? (
        <WriteCharacter answer={answer} onAnswer={onAnswer} />
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {choices.map((option, i) => {
            let tone =
              "border-slate-200 bg-white text-slate-900 hover:border-teal-300";
            if (done && i === item.answerIndex)
              tone = "border-teal-600 bg-teal-50 text-teal-950";
            else if (done && i === answer)
              tone = "border-red-400 bg-red-50 text-red-900";
            else if (done) tone = "border-slate-200 bg-white text-slate-500";
            return (
              <button
                key={option}
                type="button"
                lang={textLang}
                disabled={done}
                onClick={() => onAnswer(i)}
                className={`${optionClass} ${replies ? "max-sm:px-3" : ""} ${tone}`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}
      <p
        aria-live="polite"
        className={
          done
            ? `mt-2 text-base font-bold ${right ? "text-teal-800" : "text-red-800"}`
            : "sr-only"
        }
      >
        {done ? (
          right ? (
            <>
              {label("correct")}
              {item.words || item.answer ? (
                <>
                  :{" "}
                  <span lang={textLang}>
                    {item.words ? answer + item.end : solution}
                  </span>
                </>
              ) : null}
            </>
          ) : (
            <>
              {typeof answer === "string" && answer ? (
                <>
                  {label("yours")}: <span lang={textLang}>{answer}</span>.{" "}
                </>
              ) : null}
              {label("answer")}: <span lang={textLang}>{solution}</span>
            </>
          )
        ) : null}
      </p>
    </>
  );
}

function WriteCharacter({ answer, onAnswer }) {
  const label = useLabel();
  const textLang = useContext(TextLang);
  const { letters } = WRITING[textLang];
  const inputLabel = label(letters.length ? "typeAnswer" : "oneCharacter");
  const [text, setText] = useState("");
  if (answer !== undefined) return null;
  return (
    <form
      className="group mt-2 flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) onAnswer(text.trim());
      }}
    >
      <input
        lang={textLang}
        aria-label={inputLabel}
        placeholder={inputLabel}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-h-11 w-44 rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg text-slate-950 placeholder:text-sm placeholder:text-slate-500 focus-visible:outline-3 focus-visible:outline-teal-700"
      />
      <button type="submit" disabled={!text.trim()} className={actionClass}>
        {label("check")}
      </button>
      {letters.length ? (
        <fieldset className="hidden w-full flex-wrap gap-1 border-0 p-0 group-focus-within:flex">
          <legend className="sr-only">{label("accents")}</legend>
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              // Keeps the cursor and the phone keyboard in the text box.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setText(text + letter)}
              className="size-10 rounded-xl border border-slate-200 bg-slate-50 text-lg font-semibold text-slate-900 hover:border-teal-300"
            >
              {letter}
            </button>
          ))}
        </fieldset>
      ) : null}
    </form>
  );
}

function WordOrder({ answer, item, onAnswer }) {
  const label = useLabel();
  const [picked, setPicked] = useState([]);
  const textLang = useContext(TextLang);
  const { gap } = WRITING[textLang];
  if (answer !== undefined) return null;
  return (
    <div className="mt-2 space-y-3">
      <p
        lang={textLang}
        className="min-h-12 border-b-2 border-slate-300 pb-2 text-lg font-bold text-slate-950"
      >
        {picked.map((i) => item.words[i]).join(gap)}
        {picked.length === item.words.length ? item.end : ""}
      </p>
      <div className="flex flex-wrap gap-2">
        {item.words.map((word, i) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: a word can appear twice and the order never changes.
            key={`${word}-${i}`}
            type="button"
            lang={textLang}
            disabled={picked.includes(i)}
            onClick={() => setPicked([...picked, i])}
            className={`${optionClass} border-slate-200 bg-white text-slate-900 hover:border-teal-300 disabled:opacity-30`}
          >
            {word}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={picked.length !== item.words.length}
          onClick={() => onAnswer(picked.map((i) => item.words[i]).join(gap))}
          className={actionClass}
        >
          {label("check")}
        </button>
        <button
          type="button"
          disabled={!picked.length}
          onClick={() => setPicked(picked.slice(0, -1))}
          className="min-h-11 rounded-full border-2 border-slate-200 px-4 text-sm font-bold text-slate-800 disabled:text-slate-500"
        >
          {label("undo")}
        </button>
      </div>
    </div>
  );
}
