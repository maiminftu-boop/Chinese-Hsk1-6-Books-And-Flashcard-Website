"use client";

import Link from "next/link";
import BoyaShelf from "@/components/courses/boya-shelf";
import { useLanguage } from "@/components/language/language-provider";
import { SectionHeading } from "@/components/ui/card";
import { LevelTile, PageHero } from "@/components/ui/level-hero";

export default function ConversationsView({ summaries = [], boyaBooks = [] }) {
  const { tr } = useLanguage();

  return (
    <div className="space-y-10 pb-8">
      <PageHero
        title={tr("conversationLessonsByLevel")}
        text={tr("conversationsHeroDesc")}
        mascot={2}
      />
      <BoyaShelf books={boyaBooks} step="reading" />

      <section className="space-y-6">
        <SectionHeading
          eyebrow={tr("conversationLibrary")}
          title={tr("conversationLibrarySubtitle")}
          text={tr("conversationLibraryDesc")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((summary) => (
            <Link
              key={summary.level}
              href={`/conversations/hsk/${summary.level}`}
              className="group block rounded-[1.75rem] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
            >
              <LevelTile
                level={summary.level}
                count={`${summary.conversationCount} ${tr("unitLessons")}`}
              >
                {tr("openLibrary")}
              </LevelTile>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
