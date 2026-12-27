import { getCards } from "@/lib/admin/course-lessons";
import { getManagedHskWords } from "@/lib/admin/course-words";
import { BOYA_LEVEL, getAllBoyaWords, getBoyaLessons } from "@/lib/data/boya";
import { findLessonExample } from "@/lib/data/lesson-examples";
import { HSK_LEVELS } from "@/lib/data/schema";

export const dynamic = "force-dynamic";

const MAX_KEYS = 60;

// Returns the flashcards for a list of saved word keys ("4:ban"). Keys saved
// before levels were added are looked up in every level.
export async function POST(request) {
  let keys;
  try {
    keys = (await request.json())?.keys;
  } catch {
    keys = null;
  }
  if (
    !Array.isArray(keys) ||
    keys.length > MAX_KEYS ||
    keys.some((key) => typeof key !== "string" || key.length > 80)
  ) {
    return Response.json({ error: "Invalid word list." }, { status: 400 });
  }
  const cards = new Map();
  for (const level of HSK_LEVELS) {
    const ids = new Set(
      keys
        .filter((key) => !key.includes(":") || key.startsWith(`${level}:`))
        .map((key) => key.slice(key.indexOf(":") + 1)),
    );
    if (!ids.size) continue;
    const words = await getManagedHskWords(level);
    const found = words.filter((word) => ids.has(word.id));
    for (const card of await getCards(level, found)) {
      const key = keys.includes(`${level}:${card.id}`)
        ? `${level}:${card.id}`
        : card.id;
      if (!cards.has(key)) cards.set(key, card);
    }
  }
  for (const word of getAllBoyaWords()) {
    const key = `${BOYA_LEVEL}:${word.id}`;
    if (word.level !== BOYA_LEVEL || !keys.includes(key)) continue;
    const lesson = getBoyaLessons(word.bookId).find(
      (item) => item.unitId === word.lesson,
    );
    cards.set(key, {
      ...word,
      example: findLessonExample(word, lesson?.dialogue) || {},
      audio: { word: "", example: "" },
    });
  }
  return Response.json({
    words: keys.map((key) => cards.get(key)).filter(Boolean),
  });
}
