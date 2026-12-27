"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language/language-provider";
import { SectionHeading } from "@/components/ui/card";
import { LevelTile, PageHero } from "@/components/ui/level-hero";
import { getGrammarLevelLabel } from "@/lib/i18n/dictionaries";

export default function GrammarView({ grammarItemsCount = 0, levels = [] }) {
  const { lang, tr } = useLanguage();

  return (
    <div className="space-y-10 pb-8">
      <PageHero
        title={tr("grammarHeroTitle")}
        text={tr("grammarHeroDesc")}
        mascot={5}
      >
        <p className="mt-3 font-bold text-slate-900">
          {grammarItemsCount} {tr("grammarPoints")}
        </p>
      </PageHero>

      <section className="space-y-6">
        <SectionHeading
          eyebrow={tr("chooseALevel")}
          title={tr("grammarLevels")}
          text={tr("grammarLevelsDesc")}
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {levels.map(({ level, entries }) => (
            <Link
              key={level}
              href={`/grammar/hsk/${level}`}
              className="group block rounded-[1.75rem] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
            >
              <LevelTile
                level={level}
                count={`${getGrammarLevelLabel(level, lang)}, ${entries.length} ${tr("grammarPoints")}`}
              >
                {tr("openLevel")}
              </LevelTile>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
