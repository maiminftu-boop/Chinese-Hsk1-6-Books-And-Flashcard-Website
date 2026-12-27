"use client";

import Link from "next/link";
import BoyaShelf from "@/components/courses/boya-shelf";
import { useLanguage } from "@/components/language/language-provider";
import { SectionHeading } from "@/components/ui/card";
import { LevelTile, PageHero } from "@/components/ui/level-hero";
import { Mascot } from "@/components/ui/mascot";
import { useFlashcardLabels } from "@/lib/i18n/flashcard-labels";
import { usePersistentProgress } from "@/lib/progress/use-progress";
import { isDue } from "@/lib/progress/words";

export default function FlashcardsView({ summaries = [], boyaBooks = [] }) {
  const { tr } = useLanguage();
  const label = useFlashcardLabels();
  const { progress } = usePersistentProgress();
  const due = Object.values(progress.wordStats).filter((stats) =>
    isDue(stats),
  ).length;

  return (
    <div className="space-y-10 pb-8">
      <PageHero
        title={tr("flashcardsHeroTitle")}
        text={tr("flashcardsHeroDesc")}
        mascot={6}
      />

      {due ? (
        <section
          data-no-static-translate
          className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-[#ffe08a] p-5 sm:p-6"
        >
          <div className="flex items-center gap-4">
            <Mascot level={1} mood="think" className="size-16" />
            <div>
              <h2 className="text-xl font-black text-slate-950">
                {label("reviewTitle")}
              </h2>
              <p className="text-slate-800">{label("reviewText")}</p>
            </div>
          </div>
          <Link
            href="/flashcards/review"
            className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-black text-white transition hover:bg-slate-950"
          >
            {label("reviewStart", { n: due })}
          </Link>
        </section>
      ) : null}

      {/* Mixed Flashcard Builder Callout */}
      <div className="rounded-[2rem] border-2 border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-teal-800">
              {tr("deckMixerTitle")}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950">
            {tr("mixedDeckBannerTitle")}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 max-w-2xl">
            {tr("mixedDeckBannerDesc")}
          </p>
        </div>
        <Link
          href="/dashboard/words"
          className="rounded-full bg-teal-700 px-6 py-3 text-center text-xs sm:text-sm font-black text-white hover:bg-teal-800 shadow-xs transition shrink-0"
        >
          {tr("openMixedDeckBuilder")} &rarr;
        </Link>
      </div>

      <BoyaShelf books={boyaBooks} step="flashcards" />

      <section className="space-y-6">
        <SectionHeading
          eyebrow={tr("pickADeck")}
          title={tr("studyByLevel")}
          text={tr("studyByLevelDesc")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((summary) => (
            <Link
              key={summary.level}
              href={`/flashcards/hsk/${summary.level}`}
              className="group block rounded-[1.75rem] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
            >
              <LevelTile
                level={summary.level}
                count={`${summary.wordCount} ${tr("cards")}`}
              >
                {tr("openDeck")}
              </LevelTile>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
