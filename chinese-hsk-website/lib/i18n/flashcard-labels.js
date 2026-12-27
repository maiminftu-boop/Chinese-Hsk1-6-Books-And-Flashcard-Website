import { useLanguage } from "@/components/language/language-provider";

const LABELS = {
  all: ["All", "Tất cả"],
  due: ["Due", "Đến hạn"],
  unlearned: ["Not learned", "Chưa thuộc"],
  hard: ["Hard", "Khó"],
  favorites: ["Favorites", "Yêu thích"],
  recognition: ["Chinese → meaning", "Hán → nghĩa"],
  recall: ["Meaning → Chinese", "Nghĩa → Hán"],
  listening: ["Listening", "Nghe"],
  autoplay: ["Auto-play", "Tự đọc"],
  speed: ["Audio speed", "Tốc độ đọc"],
  shuffle: ["Shuffle", "Trộn thẻ"],
  left: ["left", "thẻ còn lại"],
  learned: ["Learned", "Đã thuộc"],
  tapToFlip: ["Tap to flip", "Chạm để lật thẻ"],
  listenThenFlip: [
    "Listen, say it back, then flip",
    "Nghe, nhẩm lại, rồi lật thẻ",
  ],
  showAnswer: ["Show answer", "Xem đáp án"],
  showFront: ["Show front", "Xem mặt trước"],
  previous: ["Previous", "Trước"],
  next: ["Next", "Sau"],
  again: ["Again", "Quên"],
  hardRating: ["Hard", "Khó"],
  good: ["Good", "Nhớ"],
  easy: ["Easy", "Dễ"],
  soon: ["in a few cards", "lát nữa gặp lại"],
  days: ["{n} d", "{n} ngày"],
  playWord: ["Word", "Đọc từ"],
  playExample: ["Sentence", "Đọc câu"],
  fromLesson: ["From the lesson", "Câu trong bài"],
  addFavorite: ["Add to favorites", "Thêm vào yêu thích"],
  removeFavorite: ["Remove from favorites", "Bỏ khỏi yêu thích"],
  keys: [
    "Keys: Space to flip, ← → to browse, 1 to 4 to rate, P to listen",
    "Phím tắt: Space lật thẻ, ← → xem thẻ khác, 1 đến 4 để chấm, P để nghe",
  ],
  guestNote: [
    "Saved on this device. Log in to study on your phone and computer together.",
    "Tiến độ đang lưu trên máy này. Đăng nhập để dùng chung trên điện thoại và máy tính.",
  ],
  logIn: ["Log in", "Đăng nhập"],
  emptyTitle: ["No cards here yet", "Chưa có thẻ nào ở đây"],
  emptyAll: ["Study all cards", "Học tất cả thẻ"],
  doneTitle: ["Session complete", "Xong buổi này rồi"],
  doneText: [
    "Cards studied: {n}. Cards to look at again: {m}.",
    "Bạn đã học {n} thẻ, trong đó có {m} thẻ cần xem lại.",
  ],
  doneClean: [
    "Cards studied: {n}. You remembered them all.",
    "Bạn đã học {n} thẻ và nhớ hết.",
  ],
  studyMissed: ["Study difficult cards ({n})", "Học lại {n} thẻ khó"],
  studyAgain: ["Start over", "Học lại từ đầu"],
  nextLesson: ["Next", "Tiếp theo"],
  openLesson: ["Read the lesson", "Đọc bài khóa"],
  passage: ["Text, sentence by sentence", "Bài đọc, từng câu một"],
  lesson: ["Lesson", "Bài"],
  extra: ["More words", "Từ bổ sung"],
  extraText: [
    "HSK words that are not in any lesson of the textbook",
    "Từ trong danh sách HSK nhưng không nằm trong bài nào của sách",
  ],
  byLesson: ["By lesson", "Học theo bài"],
  byLessonText: [
    "Each deck has the new words of one lesson, with sentences from its texts.",
    "Mỗi bộ thẻ là từ mới của một bài, kèm câu lấy từ bài khóa.",
  ],
  byLessonPartial: [
    "Each deck has the main words of one lesson on this site.",
    "Mỗi bộ thẻ là các từ chính của một bài trên web.",
  ],
  standard: ["Standard course", "Giáo trình chuẩn"],
  byGroup: ["In groups of 50", "Học theo nhóm 50 từ"],
  byGroupText: [
    "Every word of the level in list order.",
    "Toàn bộ từ của cấp này theo thứ tự danh sách.",
  ],
  words: ["words", "từ"],
  wordsRange: ["Words", "Từ"],
  study: ["Study", "Học"],
  studyAll: ["Study all {n} words", "Học cả {n} từ"],
  learnedOf: ["{n}/{m} learned", "Thuộc {n}/{m}"],
  dueCount: ["{n} due", "{n} từ đến hạn"],
  reviewTitle: ["Words to review today", "Từ cần ôn hôm nay"],
  reviewText: [
    "Words come back here just before you are likely to forget them.",
    "Từ sẽ quay lại đây đúng lúc bạn sắp quên.",
  ],
  reviewNone: ["Nothing to review right now", "Hiện chưa có từ nào cần ôn"],
  reviewNoneText: [
    "Study a lesson and rate its cards. They will appear here when it is time.",
    "Học một bài và chấm điểm các thẻ. Đến lúc cần ôn, từ sẽ hiện ở đây.",
  ],
  reviewStart: ["Review {n} words", "Ôn {n} từ"],
  reviewMore: ["Get the next words", "Lấy tiếp các từ còn lại"],
  reviewError: [
    "The words could not be loaded. Check your connection and try again.",
    "Không tải được từ. Bạn kiểm tra mạng rồi thử lại nhé.",
  ],
  retry: ["Try again", "Thử lại"],
  loading: ["Loading…", "Đang tải…"],
  backToLessons: ["All HSK {n} decks", "Các bộ thẻ HSK {n}"],
  flashcardsFor: ["Study {n} flashcards", "Học {n} thẻ từ"],
};

export function useFlashcardLabels() {
  const { lang } = useLanguage();
  return (key, values = {}) => {
    const [en, vi] = LABELS[key];
    return Object.entries(values).reduce(
      (text, [name, value]) => text.replace(`{${name}}`, value),
      lang === "vi" ? vi : en,
    );
  };
}
