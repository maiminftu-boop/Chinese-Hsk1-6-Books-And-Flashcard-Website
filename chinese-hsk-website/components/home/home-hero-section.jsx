"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language/language-provider";
import { Mascot, snacks } from "@/components/ui/mascot";
import { usePersistentProgress } from "@/lib/progress/use-progress";

export default function HomeHeroSection({ totalWords = 0, totalUnits = 0 }) {
  const { tr } = useLanguage();
  const { progress, syncStatus } = usePersistentProgress();
  const hasProgress =
    progress.learnedWords.length > 0 ||
    progress.favorites.length > 0 ||
    progress.reviewHistory.length > 0 ||
    progress.completedUnits.length > 0 ||
    progress.completedConversations.length > 0;
  const latestReview = [...progress.reviewHistory].reverse().find((review) => {
    const level = Number(review.level);
    return Number.isInteger(level) && level >= 1 && level <= 6;
  });
  const continueHref = latestReview
    ? `/flashcards/hsk/${Number(latestReview.level)}`
    : "/dashboard";
  const now = Date.now();
  const dueReviewCount = Object.values(progress.wordStats || {}).filter(
    (stats) =>
      stats?.nextReviewAt && new Date(stats.nextReviewAt).getTime() <= now,
  ).length;
  const isProgressLoading = syncStatus === "loading";

  return (
    <section className="grid gap-6 py-3 sm:py-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10">
      <div className="space-y-4 sm:space-y-5">
        <h1 className="text-balance max-w-2xl text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-black leading-[1.12] sm:leading-[1.08] text-slate-950 ">
          {tr("homeHeroTitle")}
        </h1>
        <p className="max-w-xl text-sm sm:text-base font-semibold leading-relaxed text-slate-600">
          {tr("homeHeroSubtitle")}
        </p>
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          {hasProgress ? (
            <>
              <Link
                href={continueHref}
                className="inline-flex min-h-11 items-center rounded-full bg-teal-700 px-5 py-2.5 text-xs font-black text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 sm:px-6 sm:py-3 sm:text-sm"
              >
                {tr("continueLearning")}
              </Link>
              {dueReviewCount > 0 ? (
                <Link
                  href="/flashcards/review"
                  className="inline-flex min-h-11 items-center rounded-full border border-teal-200 bg-teal-50 px-5 py-2.5 text-xs font-black text-teal-900 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 sm:px-6 sm:py-3 sm:text-sm"
                >
                  {tr("reviewDueCards")} ({dueReviewCount})
                </Link>
              ) : null}
            </>
          ) : isProgressLoading ? (
            <div
              aria-hidden="true"
              className="h-11 w-36 animate-pulse rounded-full bg-slate-200"
            />
          ) : (
            <Link
              href="/hsk/1"
              className="inline-flex min-h-11 items-center rounded-full bg-teal-700 px-5 py-2.5 text-xs font-black text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 sm:px-6 sm:py-3 sm:text-sm"
            >
              {tr("startHsk1")}
            </Link>
          )}
          <Link
            href="/flashcards"
            className="inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-black text-slate-900 shadow-xs transition hover:-translate-y-0.5 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 sm:px-6 sm:py-3 sm:text-sm"
          >
            {tr("reviewFlashcards")}
          </Link>
          <Link
            href="/grammar"
            className="inline-flex min-h-11 items-center rounded-full border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs font-black text-blue-900 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 sm:px-6 sm:py-3 sm:text-sm"
          >
            {tr("grammarPath")}
          </Link>
        </div>
        <p className="font-bold text-slate-700">
          {totalWords} {tr("words")}, {totalUnits} {tr("units")}
        </p>
      </div>

      <Steamer />
    </section>
  );
}

const MENU_TITLE = {
  en: "What are you having today?",
  vi: "Hôm nay ăn món nào?",
  zh: "今天吃什么？",
  ar: "ماذا ستأكل اليوم؟",
};

// A bamboo steamer with one snack for each level.
function Steamer() {
  const { lang } = useLanguage();
  return (
    <nav
      aria-label="HSK 1-6"
      data-no-static-translate
      className="rounded-[2.5rem] border-[10px] border-[#dba968] bg-[#fbe6c3] p-4 sm:p-6"
    >
      <p className="text-center text-xl font-black text-slate-950 sm:text-2xl">
        {MENU_TITLE[lang] || MENU_TITLE.en}
      </p>
      <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
        {Object.entries(snacks).map(([level, snack]) => (
          <li key={level}>
            <Link
              href={`/hsk/${level}`}
              className="group flex flex-col items-center rounded-3xl py-2 text-center focus-visible:outline-3 focus-visible:outline-teal-700"
            >
              <Mascot
                level={level}
                className="hop-on-hover size-20 sm:size-28"
              />
              <span
                lang="zh-Hans"
                className="hanzi-display mt-1 text-xl text-slate-950 sm:text-2xl"
              >
                {snack.hanzi}
              </span>
              <span className="text-xs font-semibold text-slate-700">
                {snack.pinyin}
              </span>
              <span className="mt-1 rounded-full bg-white px-3 py-0.5 text-sm font-black text-slate-900">
                HSK {level}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
