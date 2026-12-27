import { useLanguage } from "@/components/language/language-provider";

const LABELS = {
  title: ["Which textbook are you following?", "Bạn học theo giáo trình nào?"],
  text: [
    "Pick a book, then go lesson by lesson: new words, text, grammar, practice.",
    "Chọn một quyển rồi học lần lượt từng bài: từ mới, bài khóa, ngữ pháp, bài tập.",
  ],
  hsk: ["HSK", "HSK"],
  hskText: [
    "Follows the exam levels. Good if you are aiming for the HSK.",
    "Đi theo từng cấp thi. Hợp khi bạn muốn thi HSK.",
  ],
  boya: ["Boya", "Boya"],
  boyaText: [
    "The Peking University series, nine volumes from beginner to advanced.",
    "Bộ sách của Đại học Bắc Kinh, 9 quyển từ sơ cấp đến cao cấp.",
  ],
  new: ["New HSK Course (HSK 3.0)", "HSK bản mới (3.0)"],
  standard: ["HSK Standard Course", "HSK giáo trình chuẩn"],
  // Boya levels. The HSK range compares the vocabulary size printed in the
  // books (1000, 3000, 5000, 10000 words) with the site's HSK word lists.
  starter: ["Elementary", "Sơ cấp"],
  faster: ["Lower intermediate", "Tiền trung cấp"],
  sprint: ["Intermediate", "Trung cấp"],
  flying: ["Advanced", "Cao cấp"],
  starterLevel: ["About HSK 1 to 3", "Ngang khoảng HSK 1 đến 3"],
  fasterLevel: ["About HSK 4 to 5", "Ngang khoảng HSK 4 đến 5"],
  sprintLevel: ["About HSK 5 to 6", "Ngang khoảng HSK 5 đến 6"],
  flyingLevel: ["Above HSK 6", "Trên HSK 6"],
  boyaPending: [
    "The Boya lessons are not written yet. They will appear on this shelf volume by volume.",
    "Bài Boya chưa soạn. Soạn xong quyển nào, quyển đó sẽ mở ở kệ này.",
  ],
  pending: ["No lessons yet", "Chưa có bài"],
  lessonsDone: ["{n}/{m} lessons done", "Xong {n}/{m} bài"],
  resume: ["Pick up where you left off", "Học tiếp bài đang dở"],
  lesson: ["Lesson {n}", "Bài {n}"],
  wordCount: ["{n} words", "{n} từ"],
  upNext: ["Study now", "Học bài này"],
  moreComing: [
    "Lessons 1 to {n} are ready. The book has {m} lessons, and the rest are on their way.",
    "Đã có bài 1 đến {n}. Sách có {m} bài, các bài sau đang được soạn tiếp.",
  ],
  boyaReadingText: [
    "Open a book, then pick a lesson to read its dialogues and stories.",
    "Mở một quyển rồi chọn bài để đọc hội thoại và truyện ngắn.",
  ],
  boyaCardsText: [
    "Open a book, then pick a lesson to study its new words.",
    "Mở một quyển rồi chọn bài để học thẻ từ mới.",
  ],
  lessonCount: ["{n} lessons", "{n} bài"],
  cardCount: ["{n} cards", "{n} thẻ từ"],
  openBook: ["Open", "Mở sách"],
  backToLesson: ["Back to the lesson", "Quay lại bài học"],
  done: ["Done", "Đã xong"],
  allBooks: ["All textbooks", "Các giáo trình"],
  allLessons: ["All lessons in this book", "Mục lục quyển này"],
  steps: ["Lesson steps", "Các bước của bài"],
  words: ["New words", "Từ mới"],
  reading: ["Text", "Bài khóa"],
  grammar: ["Grammar", "Ngữ pháp"],
  practice: ["Practice", "Bài tập"],
  workbook: ["Workbook", "Workbook"],
  flashcards: ["Study {n} flashcards", "Học {n} thẻ từ"],
  continueTo: ["Next: {name}", "Tiếp: {name}"],
  finish: [
    "Finished this lesson? Mark it so you know where you are.",
    "Học xong bài này chưa? Đánh dấu để nhớ mình học tới đâu nha.",
  ],
  nextLesson: ["Next lesson: {name}", "Bài tiếp theo: {name}"],
};

// Boya volumes are named by level, such as "Sơ cấp 2". HSK books keep the
// Chinese title, which already shows the level.
export const boyaName = (label, book) =>
  book.track === "boya" ? `${label(book.shelf)} ${book.volume}` : null;

export function useCourseLabels() {
  const { lang } = useLanguage();
  return (key, values = {}) => {
    const [en, vi] = LABELS[key];
    return Object.entries(values).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, () => value),
      lang === "vi" ? vi : en,
    );
  };
}
