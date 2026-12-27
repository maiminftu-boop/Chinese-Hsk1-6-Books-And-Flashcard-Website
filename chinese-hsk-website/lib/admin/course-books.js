import { getManagedConversationsForLevel } from "@/lib/admin/course-conversations";
import { getManagedHskWords } from "@/lib/admin/course-words";
import { getBoyaLessons, getBoyaLessonWords } from "@/lib/data/boya";
import { BOOKS, getBook } from "@/lib/data/courses";
import { findLessonExample } from "@/lib/data/lesson-examples";
import { getWorkbookLesson } from "@/lib/data/workbook";

const withoutLessonNumber = (title = "") =>
  title.replace(/^(第\d+课|Lesson \d+)[：:]\s*/, "");

async function readLessons(book) {
  if (!book?.source) return [];
  const { level, curriculum } = book.source;
  if (curriculum === "boya") return getBoyaLessons(book.id);
  const conversations = await getManagedConversationsForLevel(level);
  return conversations
    .filter(
      (item) =>
        item.status === "ready" &&
        item.dialogue?.length &&
        (item.curriculum === "hsk3") === (curriculum === "hsk3"),
    )
    .sort((a, b) => a.unitId - b.unitId);
}

const summarize = (conversation) => ({
  id: conversation.id,
  number: Number(conversation.unitId),
  zh: withoutLessonNumber(conversation.title?.zh),
  en: withoutLessonNumber(conversation.title?.en),
  volume: conversation.textbook?.name || "",
  wordCount: conversation.targetVocabularyIds?.length || 0,
});

export async function getBooksWithLessons() {
  return Promise.all(
    BOOKS.map(async (book) => ({
      ...book,
      lessons: (await readLessons(book)).map(({ id, unitId }) => ({
        id,
        number: Number(unitId),
      })),
    })),
  );
}

export async function getCourseBook(id) {
  const book = getBook(id);
  const lessons = (await readLessons(book)).map(summarize);
  return lessons.length ? { ...book, lessons } : null;
}

async function readLessonWords(book, conversation) {
  if (book.source.curriculum === "boya") {
    return getBoyaLessonWords(book.id, conversation.unitId);
  }
  const words = await getManagedHskWords(book.source.level);
  const wordById = new Map(words.map((word) => [word.id, word]));
  return (conversation.targetVocabularyIds || [])
    .map((id) => wordById.get(id))
    .filter(Boolean);
}

// Flashcards for one Boya lesson. HSK lessons have their own deck pages.
export async function getBoyaDeck(bookId, number) {
  const lesson = await getCourseLesson(bookId, number);
  if (lesson?.book.source.curriculum !== "boya") return null;
  return {
    ...lesson,
    cards: lesson.words.map((word) => ({
      ...word,
      example: findLessonExample(word, lesson.conversation.dialogue) || {},
      audio: { word: "", example: "" },
    })),
  };
}

export async function getCourseLesson(bookId, number) {
  const book = getBook(bookId);
  const conversations = await readLessons(book);
  const index = conversations.findIndex(
    (item) => String(item.unitId) === String(number),
  );
  if (index < 0) return null;
  const conversation = conversations[index];
  const words = await readLessonWords(book, conversation);
  return {
    book,
    conversation,
    summary: summarize(conversation),
    words: words.map((word, index) => ({ ...word, order: index + 1 })),
    workbook: getWorkbookLesson(bookId, number),
    next: conversations[index + 1] ? summarize(conversations[index + 1]) : null,
  };
}
