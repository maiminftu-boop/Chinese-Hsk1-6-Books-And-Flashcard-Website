// The languages a learner can pick on the dashboard. `sections` holds the pages
// that belong to that language only. A section without a page is shown as
// "no lessons yet" and cannot be opened.
export const STUDY_COOKIE = "study-language";

export const STUDY_LANGUAGES = [
  {
    id: "zh",
    htmlLang: "zh-Hans",
    native: "中文",
    mascot: 1,
    tint: "#ffe3ea",
    ready: true,
    sections: {
      courses: "/courses",
      vocabulary: "/hsk/1",
      flashcards: "/flashcards",
      conversations: "/conversations",
      grammar: "/grammar",
    },
  },
  {
    id: "fr",
    htmlLang: "fr",
    native: "Français",
    mascot: "croissant",
    tint: "#fff0c4",
    ready: false,
    sections: {},
  },
  {
    id: "ja",
    htmlLang: "ja",
    native: "日本語",
    mascot: "onigiri",
    tint: "#e8dffc",
    ready: false,
    sections: {},
  },
];

export const getStudyLanguage = (id) =>
  STUDY_LANGUAGES.find((language) => language.id === id) || null;

// Pages written for Chinese only, whatever language was picked before.
const CHINESE_PATHS = [
  "/courses",
  "/hsk",
  "/flashcards",
  "/conversations",
  "/grammar",
  "/books",
  "/dashboard/words",
];

export const isChinesePath = (pathname = "") =>
  pathname === "/" ||
  CHINESE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
