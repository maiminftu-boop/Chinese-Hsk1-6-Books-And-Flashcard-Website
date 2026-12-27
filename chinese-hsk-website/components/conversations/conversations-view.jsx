"use client";

import Link from "next/link";
import BoyaShelf from "@/components/courses/boya-shelf";
import { useLanguage } from "@/components/language/language-provider";
import { SectionHeading } from "@/components/ui/card";
import { LevelTile, PageHero } from "@/components/ui/level-hero";
import { Mascot } from "@/components/ui/mascot";
import { useCourseLabels } from "@/lib/i18n/course-labels";

export default function ConversationsView({ levels = [], boyaBooks = [] }) {
  const { tr } = useLanguage();
  const label = useCourseLabels();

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
          {levels.map(({ level, lessonCount }) =>
            lessonCount ? (
              <Link
                key={level}
                href={`/conversations/hsk/${level}`}
                className="group block rounded-[1.75rem] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
              >
                <LevelTile
                  level={level}
                  count={label("lessonCount", { n: lessonCount })}
                >
                  {tr("openLibrary")}
                </LevelTile>
              </Link>
            ) : (
              <div
                key={level}
                className="flex items-center gap-4 rounded-[1.75rem] border-2 border-slate-200 bg-white p-5"
              >
                <Mascot
                  level={level}
                  mood="sleep"
                  className="size-20 opacity-60 sm:size-24"
                />
                <div>
                  <p className="text-2xl font-black text-slate-950">
                    HSK {level}
                  </p>
                  <p className="font-semibold text-slate-700">
                    {label("pending")}
                  </p>
                </div>
              </div>
            ),
          )}
        </div>
      </section>
    </div>
  );
}
