import { useLanguage } from "@/components/language/language-provider";

const LABELS = {
  question: [
    "Which language do you want to learn?",
    "Bạn muốn học ngôn ngữ nào?",
  ],
  questionText: [
    "Pick one to open its dashboard. You can switch at any time.",
    "Chọn một ngôn ngữ để mở bảng tiến độ. Bạn đổi lúc nào cũng được.",
  ],
  zh: ["Chinese", "Tiếng Trung"],
  fr: ["French", "Tiếng Pháp"],
  ja: ["Japanese", "Tiếng Nhật"],
  noLessons: ["No lessons yet", "Chưa có bài"],
  frText: [
    "French will follow the CEFR levels, A1 to C2. No lessons have been added yet.",
    "Tiếng Pháp sẽ chia theo khung CEFR, từ A1 đến C2. Hiện chưa có bài học nào.",
  ],
  jaText: [
    "Japanese will follow the JLPT levels, N5 to N1. No lessons have been added yet.",
    "Tiếng Nhật sẽ chia theo cấp JLPT, từ N5 đến N1. Hiện chưa có bài học nào.",
  ],
  zhLearn: ["Learn Chinese", "Học tiếng Trung"],
  frLearn: ["Learn French", "Học tiếng Pháp"],
  jaLearn: ["Learn Japanese", "Học tiếng Nhật"],
};

export function useStudyLabels() {
  const { lang } = useLanguage();
  return (key) => LABELS[key][lang === "vi" ? 1 : 0];
}
