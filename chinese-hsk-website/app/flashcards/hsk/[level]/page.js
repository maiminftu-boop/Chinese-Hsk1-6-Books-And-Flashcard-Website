import { notFound } from "next/navigation";
import FlashcardDeck from "@/components/flashcards/flashcard-deck";
import FlashcardLevelHero from "@/components/flashcards/flashcard-level-hero";
import LevelDecksView from "@/components/flashcards/level-decks-view";
import { getCards, getLessonSummaries } from "@/lib/admin/course-lessons";
import {
  getManagedHskWords,
  getManagedUnitsForLevel,
} from "@/lib/admin/course-words";
import { levelThemes } from "@/lib/data/design";
import { UNIT_SIZE } from "@/lib/data/schema";

// Older links open part of the level directly: ?start=1&end=50, ?unit=2.
function selectWords(words, query) {
  if (query.deck === "all") return words;
  if (query.start && query.end) {
    return words.slice(Math.max(0, Number(query.start) - 1), Number(query.end));
  }
  if (query.unit) {
    const start = (Number(query.unit) - 1) * UNIT_SIZE;
    return words.slice(start, start + UNIT_SIZE);
  }
  return [];
}

export default async function LevelFlashcardsPage({ params, searchParams }) {
  const { level } = await params;
  const theme = levelThemes[Number(level)];
  if (!theme) notFound();
  const words = await getManagedHskWords(level);
  const selected = selectWords(words, await searchParams);

  if (selected.length) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 pb-12">
        <FlashcardLevelHero
          accent={theme.accent}
          level={level}
          wordCount={selected.length}
        />
        <FlashcardDeck words={await getCards(level, selected)} />
      </div>
    );
  }

  const [lessons, units] = await Promise.all([
    getLessonSummaries(level),
    getManagedUnitsForLevel(level),
  ]);
  return (
    <div className="space-y-10">
      <FlashcardLevelHero
        accent={theme.accent}
        level={level}
        wordCount={words.length}
      />
      <LevelDecksView
        level={Number(level)}
        lessons={lessons}
        units={units.map(({ id, start, end, words: unitWords }) => ({
          id,
          start,
          end,
          wordIds: unitWords.map((word) => word.id),
        }))}
        wordCount={words.length}
      />
    </div>
  );
}
