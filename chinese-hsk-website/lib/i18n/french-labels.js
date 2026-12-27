import { useLanguage } from "@/components/language/language-provider";

const LABELS = {
  book: [
    "Follows the units of the textbook {title}. The dialogues, grammar notes and exercises are new.",
    "Theo từng bài của giáo trình {title}. Hội thoại, ngữ pháp và bài tập được soạn mới.",
  ],
  unit: ["Unit {n}", "Bài {n}"],
  counts: [
    "{words} words, {dialogues} dialogues, {questions} questions",
    "{words} từ, {dialogues} hội thoại, {questions} câu bài tập",
  ],
  done: ["Done", "Đã xong"],
  back: ["All units", "Tất cả các bài"],
  steps: ["Lesson steps", "Các bước của bài"],
  words: ["Words", "Từ vựng"],
  dialogues: ["Dialogues", "Hội thoại"],
  grammar: ["Grammar", "Ngữ pháp"],
  phrases: ["Phrases", "Mẫu câu"],
  exercises: ["Exercises", "Bài tập"],
  learned: ["{n}/{m} words learned", "Đã thuộc {n}/{m} từ"],
  markLearned: ["Mark as learned", "Đánh dấu đã thuộc"],
  study: ["Study {n} flashcards", "Học {n} thẻ từ"],
  wordCount: ["{n} words", "{n} từ"],
  masculine: ["masculine noun", "danh từ giống đực"],
  feminine: ["feminine noun", "danh từ giống cái"],
  genderKey: [
    "m: masculine noun, f: feminine noun",
    "m: danh từ giống đực, f: danh từ giống cái",
  ],
  showTranslation: ["Show translation", "Hiện bản dịch"],
  hideTranslation: ["Hide translation", "Ẩn bản dịch"],
  listen: ["Listen", "Nghe"],
  next: ["Next: {name}", "Tiếp: {name}"],
  nextUnit: ["Next unit: {name}", "Bài tiếp theo: {name}"],
  finish: [
    "Finished this unit? Mark it so you know where you are.",
    "Học xong bài này chưa? Đánh dấu để nhớ mình học tới đâu nha.",
  ],
  flip: ["Turn the card", "Lật thẻ"],
  again: ["Not yet", "Chưa nhớ"],
  known: ["I know it", "Đã nhớ"],
  left: ["{n} cards left", "Còn {n} thẻ"],
  deckDone: ["You went through the whole deck!", "Bạn đã học hết bộ thẻ!"],
  restart: ["Start again", "Học lại từ đầu"],
  toLesson: ["Back to the lesson", "Quay lại bài học"],
  continueUnit: [
    "Continue with {level}, unit {n}",
    "Học tiếp {level}, bài {n}",
  ],
  shelf: ["Grammar books", "Kệ sách ngữ pháp"],
  grammarBook: [
    "Levels {level}, {n} chapters, {q} questions",
    "Trình độ {level}, {n} chương, {q} câu bài tập",
  ],
  chaptersDone: ["{n}/{m} chapters done", "Xong {n}/{m} chương"],
  allBooks: ["Grammar books", "Kệ sách ngữ pháp"],
  grammarIntro: [
    "Follows the chapters of Practice Makes Perfect: Complete French All-in-One, sorted by topic. The explanations, examples and exercises are new.",
    "Theo các chương của sách Practice Makes Perfect: Complete French All-in-One, xếp lại theo chủ đề. Phần giải thích, ví dụ và bài tập được soạn mới.",
  ],
  continueChapter: ["Study: {name}", "Học: {name}"],
  chapter: ["Chapter {n}", "Chương {n}"],
  appendix: ["Appendix", "Phụ lục"],
  chapterCounts: ["{n} topics, {q} questions", "{n} mục, {q} câu bài tập"],
  inChapter: ["In this chapter", "Trong chương này"],
  finishChapter: [
    "Finished this chapter? Mark it so you know where you are.",
    "Học xong chương này chưa? Đánh dấu để nhớ mình học tới đâu nha.",
  ],
  nextChapter: ["Next chapter: {name}", "Chương tiếp theo: {name}"],
  verbTables: ["Verb tables", "Bảng chia động từ"],
  verbCount: ["{n} verbs", "{n} động từ"],
  findVerb: ["Find a verb", "Tìm động từ"],
  unitsDone: ["{n}/{m} units done", "Xong {n}/{m} bài"],
};

export function useFrenchLabels() {
  const { lang } = useLanguage();
  const label = (key, values = {}) =>
    Object.entries(values).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, () => value),
      LABELS[key][lang === "vi" ? 1 : 0],
    );
  // Content is written in Vietnamese and English.
  const meaning = (item) => (lang === "vi" ? item.vi : item.en);
  return { label, meaning };
}
