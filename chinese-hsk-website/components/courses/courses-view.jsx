"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mascot, snacks } from "@/components/ui/mascot";
import { TRACKS } from "@/lib/data/courses";
import { boyaName, useCourseLabels } from "@/lib/i18n/course-labels";
import { readLastLesson } from "@/lib/progress/last-lesson";
import { usePersistentProgress } from "@/lib/progress/use-progress";

const TRACK_STYLE = {
  hsk: { mascot: 1, zh: "汉语水平考试", tint: "#ffe3ea" },
  boya: { mascot: "tea", zh: "博雅汉语", tint: "#d9f2dd" },
};

export default function CoursesView({ books }) {
  const label = useCourseLabels();
  const { progress } = usePersistentProgress();
  const [track, setTrack] = useState("hsk");
  const [last, setLast] = useState(null);

  useEffect(() => {
    const saved = readLastLesson();
    setLast(saved);
    const asked = new URLSearchParams(window.location.search).get("track");
    if (TRACKS.includes(asked)) setTrack(asked);
  }, []);

  const chooseTrack = (id) => {
    setTrack(id);
    window.history.replaceState(null, "", `?track=${id}`);
  };
  const shown = books.filter((book) => book.track === track);
  const lastBook = books.find((book) =>
    last?.href?.startsWith(`/courses/${book.id}/`),
  );
  const shelves = [...new Set(shown.map((book) => book.shelf))];

  return (
    <div className="space-y-8 pb-10" data-no-static-translate>
      <header>
        <h1 className="text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
          {label("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
          {label("text")}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {TRACKS.map((id) => {
          const active = id === track;
          const style = TRACK_STYLE[id];
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => chooseTrack(id)}
              className={`group flex items-center gap-4 rounded-[2rem] border-4 p-4 text-start transition focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700 sm:gap-6 sm:p-6 ${
                active
                  ? "border-slate-900"
                  : "border-transparent hover:border-slate-300"
              }`}
              style={{ backgroundColor: style.tint }}
            >
              <Mascot
                level={style.mascot}
                mood={active ? "cheer" : "happy"}
                className="hop-on-hover size-20 sm:size-28"
              />
              <span className="min-w-0">
                <span className="block text-3xl font-black leading-none text-slate-950 sm:text-4xl">
                  {label(id)}
                </span>
                <span
                  lang="zh-Hans"
                  className="hanzi-display mt-1 block text-lg text-slate-800"
                >
                  {style.zh}
                </span>
                <span className="mt-1 block font-medium leading-snug text-slate-700">
                  {label(`${id}Text`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {last?.href ? (
        <Link
          href={last.href}
          className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-slate-200 bg-white px-5 py-4 transition hover:border-teal-300"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-slate-600">
              {label("resume")}
            </span>
            <span className="block font-black text-slate-950">
              <span lang="zh-Hans">
                {lastBook ? boyaName(label, lastBook) || last.book : last.book}
              </span>
              , {label("lesson", { n: last.number })}:{" "}
              <span lang="zh-Hans" className="font-normal">
                {last.title}
              </span>
            </span>
          </span>
          <span className="rounded-full bg-slate-900 px-5 py-2 text-sm font-black text-white">
            {label("upNext")}
          </span>
        </Link>
      ) : null}

      {track === "boya" && shown.every((book) => !book.lessons.length) ? (
        <p className="rounded-3xl bg-amber-100 px-5 py-4 font-semibold text-amber-950">
          {label("boyaPending")}
        </p>
      ) : null}

      {shelves.map((shelf) => (
        <section key={shelf}>
          <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
            {label(shelf)}
          </h2>
          {track === "boya" ? (
            <p className="mt-1 font-semibold text-slate-700">
              {label(`${shelf}Level`)}
            </p>
          ) : null}
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 border-b-[10px] border-[#dba968] px-1 sm:grid-cols-3 sm:px-4 lg:grid-cols-6">
            {shown
              .filter((book) => book.shelf === shelf)
              .map((book) => (
                <li key={book.id} className="flex">
                  <BookCover
                    book={book}
                    done={
                      book.lessons.filter((lesson) =>
                        progress.completedConversations.includes(lesson.id),
                      ).length
                    }
                  />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function BookCover({ book, done }) {
  const label = useCourseLabels();
  const total = book.lessons.length;
  const tint = snacks[book.mascot]?.tint || TRACK_STYLE.boya.tint;
  const cover = (
    <span
      className={`flex h-full w-full flex-col items-center rounded-t-2xl border-2 border-b-0 border-s-[10px] px-2 pb-3 pt-4 text-center ${
        total
          ? "border-slate-900 transition-transform group-hover:-translate-y-1.5"
          : "border-slate-300"
      }`}
      style={{ backgroundColor: total ? tint : "#fff" }}
    >
      <Mascot
        level={book.mascot}
        mood={total ? "happy" : "sleep"}
        className={`size-20 ${total ? "" : "opacity-60"}`}
      />
      <span className="mt-2 text-lg font-black leading-tight text-slate-950">
        {boyaName(label, book) || book.label}
      </span>
      <span lang="zh-Hans" className="text-sm leading-snug text-slate-700">
        {book.zh}
      </span>
      <span className="mt-auto pt-2 text-xs font-bold text-slate-700">
        {total ? label("lessonsDone", { n: done, m: total }) : label("pending")}
      </span>
    </span>
  );
  if (!total) return cover;
  return (
    <Link
      href={`/courses/${book.id}`}
      className="group flex w-full rounded-t-2xl focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
    >
      {cover}
    </Link>
  );
}
