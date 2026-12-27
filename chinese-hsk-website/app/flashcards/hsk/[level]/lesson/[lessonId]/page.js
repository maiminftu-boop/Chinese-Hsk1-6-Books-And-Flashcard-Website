import { notFound } from "next/navigation";
import LessonDeckView from "@/components/flashcards/lesson-deck-view";
import { getLessonDeck, getLessonSummaries } from "@/lib/admin/course-lessons";
import { HSK_LEVELS } from "@/lib/data/schema";

export const revalidate = 300;

export async function generateStaticParams() {
  const levels = await Promise.all(
    HSK_LEVELS.map(async (level) =>
      (await getLessonSummaries(level)).map((lesson) => ({
        level: String(level),
        lessonId: lesson.slug,
      })),
    ),
  );
  return levels.flat();
}

export default async function LessonFlashcardsPage({ params }) {
  const { level, lessonId } = await params;
  const deck = await getLessonDeck(level, lessonId);
  if (!deck) notFound();
  return <LessonDeckView level={Number(level)} deck={deck} />;
}
