"use client";

import Link from "next/link";
import { useState } from "react";
import CompletionToggle from "@/components/progress/completion-toggle";
import { Card, ProgressBar } from "@/components/ui/card";
import { Mascot } from "@/components/ui/mascot";
import WorkbookLesson from "@/components/workbook/workbook-lesson";
import { useFrenchLabels } from "@/lib/i18n/french-labels";
import { usePersistentProgress } from "@/lib/progress/use-progress";

const HOME = "/french/grammar";
const TILE =
  "group flex h-full flex-col rounded-3xl border-2 border-slate-200 bg-white p-5 transition hover:border-teal-300 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700";
const REFERENCE_PART = 8;

// The appendix comes after the numbered chapters of the book.
const isAppendix = (chapter) => chapter.part === REFERENCE_PART;

function useDone() {
  const { progress } = usePersistentProgress();
  return (chapter) => progress.completedConversations.includes(chapter.id);
}

// The books in the grammar section.
export function GrammarShelf({ books }) {
  const { label } = useFrenchLabels();
  const isDone = useDone();
  return (
    <section>
      <h2 className="text-2xl font-black text-slate-950">{label("shelf")}</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {books.map((book) => {
          const chapters = book.chapters.filter((c) => !isAppendix(c));
          const done = chapters.filter(isDone).length;
          return (
            <li key={book.slug}>
              <Link href={`${HOME}/${book.slug}`} className={TILE}>
                <span className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="grid h-28 w-20 shrink-0 place-items-center rounded-r-xl rounded-l-sm border-s-8 border-teal-900 bg-teal-700"
                  >
                    <Mascot level="croissant" className="size-14" />
                  </span>
                  <span className="min-w-0">
                    <span
                      lang="en"
                      className="block text-xl font-black leading-tight text-slate-950"
                    >
                      {book.title}
                    </span>
                    <span className="mt-1 block font-medium text-slate-700">
                      {label("grammarBook", {
                        level: book.level,
                        n: chapters.length,
                        q: book.chapters.reduce(
                          (sum, c) => sum + c.questionCount,
                          0,
                        ),
                      })}
                    </span>
                  </span>
                </span>
                <span className="mt-4 mb-2 text-sm font-bold text-teal-800">
                  {label("chaptersDone", { n: done, m: chapters.length })}
                </span>
                <ProgressBar value={(100 * done) / chapters.length} />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BackLink({ href, children }) {
  return (
    <Link href={href} className="font-bold text-teal-800 hover:underline">
      ← {children}
    </Link>
  );
}

function PageTitle({ children, lang }) {
  return (
    <h1
      lang={lang}
      className="mt-3 text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl"
    >
      {children}
    </h1>
  );
}

// The table of contents of one book.
export function GrammarContents({ book }) {
  const { label, meaning } = useFrenchLabels();
  const isDone = useDone();
  const upNext = book.chapters.find((chapter) => !isDone(chapter));
  return (
    <div className="space-y-8 pb-10" data-no-static-translate>
      <header>
        <BackLink href={HOME}>{label("allBooks")}</BackLink>
        <PageTitle lang="en">{book.title}</PageTitle>
        <p className="mt-2 max-w-2xl font-medium text-slate-700">
          {label("grammarIntro")}
        </p>
        {upNext ? (
          <Link
            href={`${HOME}/${book.slug}/${upNext.number}`}
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-teal-700 px-5 py-2 text-sm font-black text-white hover:bg-teal-800"
          >
            {label("continueChapter", { name: upNext.title.fr })}
          </Link>
        ) : null}
      </header>
      {book.parts.map((part, index) => (
        <section key={part.en}>
          <h2 className="text-2xl font-black text-slate-950">
            {index + 1}. {meaning(part)}
          </h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2">
            {book.chapters
              .filter((chapter) => chapter.part === index + 1)
              .map((chapter) => (
                <li key={chapter.number}>
                  <Link
                    href={`${HOME}/${book.slug}/${chapter.number}`}
                    className={TILE}
                  >
                    <span className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-bold text-teal-800">
                        {isAppendix(chapter)
                          ? label("appendix")
                          : label("chapter", { n: chapter.number })}
                      </span>
                      {isDone(chapter) ? (
                        <span className="font-black text-teal-800">
                          {label("done")}
                        </span>
                      ) : null}
                    </span>
                    <span
                      lang="fr"
                      className="text-xl font-black leading-tight text-slate-950"
                    >
                      {chapter.title.fr}
                    </span>
                    <span className="text-slate-700">
                      {meaning(chapter.title)}
                    </span>
                    <span className="mt-2 text-sm font-medium text-slate-600">
                      {label("chapterCounts", {
                        n: chapter.sectionCount,
                        q: chapter.questionCount,
                      })}
                    </span>
                  </Link>
                </li>
              ))}
            {index + 1 === REFERENCE_PART ? (
              <li>
                <Link href={`${HOME}/${book.slug}/verbs`} className={TILE}>
                  <span className="text-sm font-bold text-teal-800">
                    {label("appendix")}
                  </span>
                  <span
                    lang="fr"
                    className="text-xl font-black leading-tight text-slate-950"
                  >
                    Tableaux de conjugaison
                  </span>
                  <span className="text-slate-700">{label("verbTables")}</span>
                  <span className="mt-2 text-sm font-medium text-slate-600">
                    {label("verbCount", { n: book.verbCount })}
                  </span>
                </Link>
              </li>
            ) : null}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Cell({ value }) {
  const { meaning } = useFrenchLabels();
  if (typeof value === "string") return <span lang="fr">{value}</span>;
  return meaning(value);
}

// Wide tables scroll inside their own box and keep the first column in view.
function GrammarTable({ table, name }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a scroll box is not a fieldset.
    <div
      role="group"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: lets the keyboard scroll a wide table.
      tabIndex={0}
      aria-label={name}
      className="mt-4 overflow-x-auto rounded-2xl border-2 border-slate-200 focus-visible:outline-3 focus-visible:outline-teal-700"
    >
      <table className="w-full border-collapse text-start">
        <thead>
          <tr className="bg-teal-50">
            {table.head.map((value, i) => (
              <th
                // biome-ignore lint/suspicious/noArrayIndexKey: the columns never change.
                key={i}
                scope="col"
                className={`px-3 py-2 text-start align-bottom text-sm font-black text-teal-950 ${i ? "" : "sticky start-0 bg-teal-50"}`}
              >
                <Cell value={value} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the rows never change.
            <tr key={r} className="border-t-2 border-slate-100">
              {row.map((value, i) => (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: the columns never change.
                  key={i}
                  className={`min-w-24 px-3 py-2 align-top text-slate-900 ${i ? "" : "sticky start-0 max-w-40 bg-white font-bold"}`}
                >
                  <Cell value={value} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ block, name }) {
  const { meaning } = useFrenchLabels();
  if (block.type === "table") return <GrammarTable table={block} name={name} />;
  if (block.type === "list") {
    return (
      <div className="mt-5">
        <h3 className="font-black text-slate-950">{meaning(block.title)}</h3>
        <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
          {block.items.map((item) => (
            <li key={item.fr} className="border-b border-slate-200 py-2">
              <p lang="fr" className="font-bold text-slate-950">
                {item.fr}
              </p>
              <p className="text-slate-700">{meaning(item)}</p>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
      <h3 lang="fr" className="text-lg font-black text-slate-950">
        {block.title.fr}
      </h3>
      <p className="text-slate-700">{meaning(block.title)}</p>
      <ol className="mt-3 space-y-3">
        {block.lines.map((line) => (
          <li key={line.fr}>
            <p lang="fr" className="text-sm font-black text-teal-800">
              {line.speaker}
            </p>
            <p lang="fr" className="text-lg leading-7 text-slate-950">
              {line.fr}
            </p>
            <p className="text-sm leading-6 text-slate-600">{meaning(line)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function GrammarChapter({ book, chapter, next }) {
  const { label, meaning } = useFrenchLabels();
  const path = `${HOME}/${book.slug}`;
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10" data-no-static-translate>
      <header>
        <BackLink href={path}>{book.title}</BackLink>
        <p className="mt-3 font-semibold text-slate-700">
          {isAppendix(chapter)
            ? label("appendix")
            : label("chapter", { n: chapter.number })}
        </p>
        <h1
          lang="fr"
          className="text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl"
        >
          {chapter.title.fr}
        </h1>
        <p className="mt-1 text-lg text-slate-700">{meaning(chapter.title)}</p>
      </header>

      <nav
        aria-label={label("inChapter")}
        className="rounded-3xl border-2 border-slate-200 bg-white p-5"
      >
        <h2 className="font-black text-slate-950">{label("inChapter")}</h2>
        <ol className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {chapter.sections.map((section, i) => (
            <li key={section.title.fr}>
              <a
                href={`#s${i + 1}`}
                className="flex min-h-11 items-center font-semibold text-teal-800 hover:underline"
              >
                {i + 1}. {meaning(section.title)}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#exercises"
              className="flex min-h-11 items-center font-black text-teal-800 hover:underline"
            >
              {label("exercises")}
            </a>
          </li>
        </ol>
      </nav>

      {chapter.sections.map((section, i) => (
        <div key={section.title.fr} id={`s${i + 1}`} className="scroll-mt-28">
          <Card className="max-sm:p-4">
            <h2 lang="fr" className="text-2xl font-black text-slate-950">
              {i + 1}. {section.title.fr}
            </h2>
            {meaning(section.title) !== section.title.fr ? (
              <p className="font-semibold text-teal-800">
                {meaning(section.title)}
              </p>
            ) : null}
            <ul className="mt-3 list-disc space-y-1 ps-5 leading-7 text-slate-800">
              {meaning(section).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            {section.blocks.map((block, b) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the blocks never change.
              <Block key={b} block={block} name={meaning(section.title)} />
            ))}
            <ul className="mt-5 space-y-3 border-t-2 border-slate-100 pt-4">
              {section.examples.map((example) => (
                <li key={example.fr}>
                  <p lang="fr" className="text-lg font-bold text-slate-950">
                    {example.fr}
                  </p>
                  <p className="text-slate-700">{meaning(example)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ))}

      <div id="exercises" className="scroll-mt-28">
        <Card className="max-sm:p-4">
          <h2 className="mb-3 text-2xl font-black text-slate-950">
            {label("exercises")}
          </h2>
          <WorkbookLesson
            lessonId={chapter.id}
            workbook={{ sections: chapter.exercises }}
            textLang="fr"
          />
        </Card>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-[2rem] border-2 border-slate-200 bg-white p-6 text-center">
        <Mascot level="croissant" mood="cheer" className="size-24" />
        <p className="font-semibold text-slate-800">{label("finishChapter")}</p>
        <CompletionToggle id={chapter.id} type="conversation" />
        <Link
          href={next ? `${path}/${next.number}` : `${path}/verbs`}
          className="font-bold text-teal-800 underline"
        >
          {next
            ? label("nextChapter", { name: next.title.fr })
            : label("verbTables")}
        </Link>
      </div>
    </div>
  );
}

const plain = (text) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").toLowerCase();

export function GrammarVerbs({ book, verbs }) {
  const { label, meaning } = useFrenchLabels();
  const [query, setQuery] = useState("");
  const wanted = plain(query.trim());
  const found = verbs.filter((verb) =>
    [verb.fr, verb.vi, verb.en].some((text) => plain(text).includes(wanted)),
  );
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10" data-no-static-translate>
      <header>
        <BackLink href={`${HOME}/${book.slug}`}>{book.title}</BackLink>
        <PageTitle lang="fr">Tableaux de conjugaison</PageTitle>
        <p className="mt-1 text-lg text-slate-700">{label("verbTables")}</p>
      </header>
      <label className="block font-bold text-slate-900">
        {label("findVerb")}
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoCapitalize="none"
          spellCheck={false}
          className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-lg font-normal text-slate-950 focus-visible:outline-3 focus-visible:outline-teal-700"
        />
      </label>
      <p aria-live="polite" className="text-sm font-bold text-slate-700">
        {label("verbCount", { n: found.length })}
      </p>
      {found.map((verb) => (
        <details
          key={verb.fr}
          className="rounded-3xl border-2 border-slate-200 bg-white"
        >
          <summary className="cursor-pointer rounded-3xl p-5 focus-visible:outline-3 focus-visible:outline-teal-700">
            <span lang="fr" className="text-xl font-black text-slate-950">
              {verb.fr}
            </span>
            <span className="ms-3 text-slate-700">{meaning(verb)}</span>
          </summary>
          <div className="px-4 pb-5 sm:px-5">
            <GrammarTable table={verb.table} name={verb.fr} />
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Impératif", verb.imperative?.join(", ") || "–"],
                ["Participe passé", `${verb.past} (${verb.aux})`],
                ["Participe présent", verb.present],
              ].map(([name, value]) => (
                <div key={name} lang="fr">
                  <dt className="text-sm font-black text-teal-800">{name}</dt>
                  <dd className="text-lg text-slate-950">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </details>
      ))}
    </div>
  );
}
