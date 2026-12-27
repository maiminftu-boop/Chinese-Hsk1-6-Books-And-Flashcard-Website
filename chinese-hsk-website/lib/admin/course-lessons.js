import { getManagedConversationsForLevel } from "@/lib/admin/course-conversations";
import { getManagedHskWords } from "@/lib/admin/course-words";
import { findLessonExample } from "@/lib/data/lesson-examples";
import { HSK_LEVELS } from "@/lib/data/schema";

const EXTRA_SIZE = 40;
// Only these levels have complete textbook word lists, so only here does
// "not in any lesson" mean something.
const EXTRA_LEVELS = [3, 4];

const isNewCurriculum = (lesson) => lesson.curriculum === "hsk3";

function lessonSlug(conversation) {
  return isNewCurriculum(conversation)
    ? String(conversation.unitId)
    : `standard-${conversation.unitId}`;
}

function toCard(word, level, example) {
  return {
    id: word.id,
    level: Number(level),
    hanzi: word.hanzi,
    pinyin: word.pinyin,
    partOfSpeech: word.partOfSpeech || "word",
    meaning: { en: word.meaning?.en || "", ar: word.meaning?.ar || "" },
    example: example || {
      hanzi: word.example?.hanzi || "",
      pinyin: word.example?.pinyin || "",
      en: word.example?.en || "",
      ar: word.example?.ar || "",
    },
    audio: {
      word: word.audio?.word || "",
      example: example ? "" : word.audio?.example || "",
    },
  };
}

async function readLessons(level) {
  if (!HSK_LEVELS.includes(Number(level))) return [];
  const conversations = await getManagedConversationsForLevel(level);
  return conversations
    .filter((item) => item.status === "ready" && item.dialogue?.length)
    .sort(
      (a, b) =>
        Number(isNewCurriculum(b)) - Number(isNewCurriculum(a)) ||
        a.unitId - b.unitId,
    );
}

async function buildLevel(level) {
  const [words, conversations] = await Promise.all([
    getManagedHskWords(level),
    readLessons(level),
  ]);
  const wordById = new Map(words.map((word) => [word.id, word]));
  const exampleById = new Map();
  const lessons = conversations.map((conversation) => {
    const lessonWords = (conversation.targetVocabularyIds || [])
      .map((id) => wordById.get(id))
      .filter(Boolean);
    const cards = lessonWords.map((word) => {
      const example = findLessonExample(word, conversation.dialogue);
      if (example && !exampleById.has(word.id)) {
        exampleById.set(word.id, example);
      }
      return toCard(word, level, example);
    });
    return {
      slug: lessonSlug(conversation),
      kind: isNewCurriculum(conversation) ? "lesson" : "standard",
      conversationId: conversation.id,
      number: Number(conversation.unitId),
      title: {
        zh: withoutLessonNumber(conversation.title?.zh),
        en: withoutLessonNumber(conversation.title?.en),
      },
      cards,
    };
  });

  if (EXTRA_LEVELS.includes(Number(level))) {
    const used = new Set(
      lessons.flatMap((lesson) => lesson.cards.map((card) => card.id)),
    );
    const rest = words.filter((word) => !used.has(word.id));
    for (let i = 0; i < rest.length; i += EXTRA_SIZE) {
      const number = i / EXTRA_SIZE + 1;
      lessons.push({
        slug: `extra-${number}`,
        kind: "extra",
        conversationId: null,
        number,
        title: null,
        cards: rest
          .slice(i, i + EXTRA_SIZE)
          .map((word) => toCard(word, level, null)),
      });
    }
  }
  return {
    lessons: lessons.filter((lesson) => lesson.cards.length),
    exampleById,
  };
}

function withoutLessonNumber(title = "") {
  return title.replace(/^(第\d+课|Lesson \d+)[：:]\s*/, "");
}

const summarize = ({ cards, ...lesson }) => ({
  ...lesson,
  wordIds: cards.map((card) => card.id),
  preview: cards.slice(0, 6).map((card) => card.hanzi),
});

// Lessons with a text to read, for each HSK level.
export async function getReadyLessonCounts() {
  return Object.fromEntries(
    await Promise.all(
      HSK_LEVELS.map(async (level) => [
        level,
        (await readLessons(level)).length,
      ]),
    ),
  );
}

export async function getLessonSummaries(level) {
  const { lessons } = await buildLevel(level);
  return lessons.map(summarize);
}

export async function getLessonDeck(level, slug) {
  const { lessons } = await buildLevel(level);
  const index = lessons.findIndex((lesson) => lesson.slug === String(slug));
  if (index < 0) return null;
  const lesson = lessons[index];
  const next = lessons[index + 1];
  return {
    ...summarize(lesson),
    cards: lesson.cards,
    next: next ? summarize(next) : null,
  };
}

// Cards for any set of words of one level, with sentences from the lessons
// where the word was taught.
export async function getCards(level, words) {
  const { exampleById } = await buildLevel(level);
  return words.map((word) => toCard(word, level, exampleById.get(word.id)));
}
