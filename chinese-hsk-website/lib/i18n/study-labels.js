import { useLanguage } from "@/components/language/language-provider";
import { getStudyLanguage } from "@/lib/data/study-languages";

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
  chooseLevel: ["Choose a level", "Chọn cấp độ"],
  levelRange: ["{first} to {last}", "{first} đến {last}"],
  allLevels: ["All levels together", "Chung cho mọi cấp"],
  emptyText: [
    "Lessons will appear here once they are added.",
    "Khi có bài, nội dung sẽ hiện ở đây.",
  ],
  backToDashboard: ["French dashboard", "Trang tiếng Pháp"],
  A1: ["Beginner", "Mới bắt đầu"],
  A2: ["Elementary", "Sơ cấp"],
  B1: ["Intermediate", "Trung cấp"],
  B2: ["Upper intermediate", "Trung cao cấp"],
  C1: ["Advanced", "Cao cấp"],
  C2: ["Proficient", "Thành thạo"],
};

export function useStudyLabels() {
  const { lang } = useLanguage();
  return (key) => LABELS[key][lang === "vi" ? 1 : 0];
}

// The short line under a section's name in the menu and on the dashboard.
export function useSectionNote() {
  const { tr } = useLanguage();
  const label = useStudyLabels();
  return (languageId, mode) => {
    const { levels, sections, unleveled } = getStudyLanguage(languageId);
    if (!sections[mode.labelKey]) return label("noLessons");
    if (!levels) return tr(mode.descKey);
    if (unleveled.includes(mode.labelKey)) return label("allLevels");
    return label("levelRange")
      .replace("{first}", levels[0])
      .replace("{last}", levels.at(-1));
  };
}
