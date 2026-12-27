// The languages a learner can pick on the dashboard. A language with `ready`
// false has no lessons yet: its levels are listed, and none of them opens.
export const STUDY_COOKIE = "study-language";

export const STUDY_LANGUAGES = [
  {
    id: "zh",
    htmlLang: "zh-Hans",
    native: "中文",
    mascot: 1,
    tint: "#ffe3ea",
    ready: true,
    levels: ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"],
  },
  {
    id: "fr",
    htmlLang: "fr",
    native: "Français",
    mascot: "croissant",
    tint: "#fff0c4",
    ready: false,
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
  },
  {
    id: "ja",
    htmlLang: "ja",
    native: "日本語",
    mascot: "onigiri",
    tint: "#e8dffc",
    ready: false,
    levels: ["N5", "N4", "N3", "N2", "N1"],
  },
];

export const getStudyLanguage = (id) =>
  STUDY_LANGUAGES.find((language) => language.id === id) || null;
