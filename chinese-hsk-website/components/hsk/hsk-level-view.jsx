"use client";

import Link from "next/link";
import LevelUnitsView from "@/components/hsk/level-units-view";
import { useLanguage } from "@/components/language/language-provider";
import { Card, Pill, SectionHeading } from "@/components/ui/card";
import { LevelHero } from "@/components/ui/level-hero";
import { studyModes } from "@/lib/data/design";
import { getLevelScene, getLevelTone } from "@/lib/i18n/dictionaries";

export default function HskLevelView({
  level,
  words = [],
  units = [],
  firstWords = [],
  hasVocabulary = false,
}) {
  const { lang, tr } = useLanguage();

  return (
    <div className="space-y-8 sm:space-y-10 pb-8">
      {/* Level Hero */}
      <LevelHero
        level={level}
        title={`HSK ${level}: ${getLevelScene(level, lang)}`}
        text={getLevelTone(level, lang)}
      >
        <p className="mt-3 text-base font-bold text-slate-900">
          {words.length} {tr("words")}, {units.length} {tr("units")}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={
              units.length ? `/hsk/${level}/unit/1` : `/grammar/hsk/${level}`
            }
            className="inline-flex min-h-11 items-center rounded-full bg-teal-700 px-6 text-sm font-black text-white hover:bg-teal-800"
          >
            {units.length
              ? `${tr("startLearning")} ${tr("unit")} 1`
              : `${tr("grammarPath")} HSK ${level}`}
          </Link>
          <Link
            href={`/flashcards/hsk/${level}`}
            className="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-black text-slate-900 hover:bg-slate-50"
          >
            {tr("reviewFlashcards")}
          </Link>
        </div>
      </LevelHero>

      {/* Main Layout Grid */}
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="order-last lg:order-first space-y-5 lg:sticky lg:top-28 lg:self-start">
          <Card>
            <h2 className="text-xl font-black text-slate-950">
              {tr("levelMap")}
            </h2>
            <div className="mt-4 grid gap-2">
              {units.length ? (
                units.map((unit) => (
                  <Link
                    key={unit.id}
                    href={`/hsk/${level}/unit/${unit.id}`}
                    className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-teal-700 hover:text-white"
                  >
                    <span>
                      {tr("unit")} {unit.id}
                    </span>
                    <span>
                      {unit.start}-{unit.end}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm font-bold leading-6 text-slate-600">
                  {tr("noWordsYet")}
                </p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-black text-slate-950">
              {tr("practiceModes")}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {studyModes.map((mode) => (
                <span
                  key={mode}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600"
                >
                  {tr(mode)}
                </span>
              ))}
            </div>
          </Card>
        </aside>

        <section className="space-y-8">
          <SectionHeading
            title={`HSK ${level}: ${tr("studyUnits")}`}
            text={tr("unitCardStudyDesc")}
          />
          <LevelUnitsView level={level} words={words} defaultUnits={units} />

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Pill tone="green">{tr("vocabularyPreview")}</Pill>
                <h2 className="mt-3 text-2xl font-black text-slate-950">
                  {tr("firstWordsInThisLevel")}
                </h2>
              </div>
              <Link
                href={`/flashcards/hsk/${level}`}
                className="text-sm font-black text-teal-700 hover:text-teal-800"
              >
                {tr("practiceTheseWords")}
              </Link>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {hasVocabulary ? (
                firstWords.map((word) => (
                  <Link
                    key={word.id}
                    href={`/hsk/${level}/word/${word.id}`}
                    className="rounded-2xl bg-slate-50 p-4 transition hover:bg-teal-700 hover:text-white"
                  >
                    <span
                      className="hanzi-display block text-3xl font-black"
                      dir="ltr"
                    >
                      <bdi>{word.hanzi}</bdi>
                    </span>
                    <span className="text-sm font-bold opacity-70" dir="ltr">
                      <bdi>{word.pinyin}</bdi>
                    </span>
                  </Link>
                ))
              ) : (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-7 text-slate-600 sm:col-span-3">
                  {tr("noWordsYet")}
                </p>
              )}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
