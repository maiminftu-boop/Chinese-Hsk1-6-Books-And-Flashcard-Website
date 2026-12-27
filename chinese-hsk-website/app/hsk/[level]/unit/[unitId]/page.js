import Link from "next/link";
import ConversationLesson from "@/components/conversations/conversation-lesson";
import UnitHeroCard from "@/components/hsk/unit-hero-card";
import { Localized } from "@/components/language/language-provider";
import { LevelHero } from "@/components/ui/level-hero";
import VocabularyList from "@/components/vocabulary/vocabulary-list";
import { getManagedConversationForUnit } from "@/lib/admin/course-conversations";
import { getManagedHskWords, getManagedUnit } from "@/lib/admin/course-words";
import { levelThemes } from "@/lib/data/design";
import { getUnitsForLevel } from "@/lib/data/hsk";
import { HSK_LEVELS } from "@/lib/data/schema";

export const revalidate = 300;

export function generateStaticParams() {
  return HSK_LEVELS.flatMap((level) =>
    getUnitsForLevel(level).map((unit) => ({
      level: String(level),
      unitId: String(unit.id),
    })),
  );
}

export default async function UnitPage({ params }) {
  const { level, unitId } = await params;
  const unit = await getManagedUnit(level, unitId);
  const allWords = await getManagedHskWords(level);
  const conversation = await getManagedConversationForUnit(level, unitId);

  if (!unit) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-black text-slate-800">
          <Localized k="unitNotFound" />
        </h2>
        <Link
          href={`/hsk/${level}`}
          className="mt-4 inline-block text-sm font-bold text-teal-700 hover:underline"
        >
          <Localized k="returnToHskLevel" /> {level}
        </Link>
      </div>
    );
  }

  const wordMap = new Map(
    (allWords || []).map((w) => [
      w.id,
      { id: w.id, hanzi: w.hanzi, pinyin: w.pinyin },
    ]),
  );

  const conversationTargetWords = conversation
    ? (conversation.targetVocabularyIds || [])
        .map((id) => wordMap.get(id))
        .filter(Boolean)
    : [];

  return (
    <div className="space-y-8 sm:space-y-10 pb-12">
      {/* Unit Hero Banner */}
      <LevelHero
        level={Number(level)}
        title={
          <>
            <Localized k="words" /> {unit.start}–{unit.end}
          </>
        }
        text={<Localized k="unitStudyAllVocab" />}
        aside={<UnitHeroCard level={level} unit={unit} />}
      />

      {/* Full-width Learning Content */}
      <div className="space-y-12">
        <section id="vocabulary">
          <VocabularyList words={unit.words} level={level} />
        </section>

        {conversation
          ? <section id="conversation">
              <ConversationLesson
                conversation={conversation}
                targetWords={conversationTargetWords}
              />
            </section>
          : null}
      </div>
    </div>
  );
}
