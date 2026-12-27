import { wordKey } from "@/lib/progress/words";

const BATCH = 60;
const MAX_CARDS = 300;

export async function loadCardsByKey(keys) {
  const batches = [];
  for (let i = 0; i < keys.length; i += BATCH) {
    batches.push(keys.slice(i, i + BATCH));
  }
  const results = await Promise.all(
    batches.map(async (batch) => {
      const response = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keys: batch }),
      });
      if (!response.ok) throw new Error("Could not load the words.");
      return (await response.json()).words;
    }),
  );
  return results.flat();
}

// Adds example sentences to words that only carry their basic details. Very
// large decks, and decks opened offline, are used as they are.
export async function withExamples(words) {
  if (words.length > MAX_CARDS) return words;
  try {
    const cards = await loadCardsByKey(words.map((word) => wordKey(word)));
    const byKey = new Map(cards.map((card) => [wordKey(card), card]));
    return words.map((word) => byKey.get(wordKey(word)) || word);
  } catch {
    return words;
  }
}
