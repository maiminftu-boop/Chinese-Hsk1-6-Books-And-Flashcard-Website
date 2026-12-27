import completeFrench from "@/source-data/french/grammar/complete-french.json";

// Built by scripts/french/build_grammar.py. Each grammar book on the shelf has
// chapters in study order, grouped in parts, and may have verb tables.
const BOOKS = [
  {
    slug: "complete-french",
    title: "Complete French All-in-One",
    level: "A1–C1",
    parts: [
      ["Nouns, articles and numbers", "Danh từ, mạo từ, số đếm"],
      ["Building sentences", "Đặt câu, câu hỏi, câu ghép"],
      ["Verbs in the present", "Động từ ở hiện tại"],
      ["Past, future, passive", "Quá khứ, tương lai, bị động"],
      [
        "Conditional, subjunctive, infinitive",
        "Điều kiện, subjonctif, nguyên mẫu",
      ],
      [
        "Prepositions, pronouns, adjectives, adverbs",
        "Giới từ, đại từ, tính từ, trạng từ",
      ],
      [
        "Vocabulary, writing, conversation",
        "Từ vựng, viết, giao tiếp, văn học",
      ],
      ["Reference", "Tra cứu"],
    ].map(([en, vi]) => ({ en, vi })),
    chapters: completeFrench.chapters,
    verbs: completeFrench.verbs,
  },
];

export const getGrammarBook = (slug) =>
  BOOKS.find((book) => book.slug === slug) || null;

export const getGrammarBooks = () => BOOKS;

const summarize = (book, chapter) => ({
  id: `fr-grammar-${book.slug}-${chapter.number}`,
  number: chapter.number,
  part: chapter.part,
  title: chapter.title,
  sectionCount: chapter.sections.length,
  questionCount: chapter.exercises.reduce(
    (sum, section) => sum + section.items.length,
    0,
  ),
});

// Everything the shelf and the table of contents show, without the chapters.
export const summarizeGrammarBook = (book) => ({
  slug: book.slug,
  title: book.title,
  level: book.level,
  parts: book.parts,
  verbCount: book.verbs.length,
  chapters: book.chapters.map((chapter) => summarize(book, chapter)),
});

export function getGrammarChapter(book, number) {
  const index = book.chapters.findIndex(
    (chapter) => String(chapter.number) === number,
  );
  if (index < 0) return null;
  const near = (i) => book.chapters[i] && summarize(book, book.chapters[i]);
  return {
    chapter: { ...book.chapters[index], id: near(index).id },
    next: near(index + 1) || null,
  };
}
