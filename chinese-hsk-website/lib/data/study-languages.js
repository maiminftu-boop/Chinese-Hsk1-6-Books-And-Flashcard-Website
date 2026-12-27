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
    path: "/french",
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    // Grammar is one shared list and is not split by level.
    unleveled: ["grammar"],
    sections: {
      courses: "/french/courses",
      vocabulary: "/french/vocabulary",
      flashcards: "/french/flashcards",
      conversations: "/french/conversations",
      grammar: "/french/grammar",
    },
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

const isUnder = (pathname, path) =>
  pathname === path || pathname.startsWith(`${path}/`);

// The language a page belongs to, or null for pages shared by all of them.
export function getPathLanguage(pathname = "") {
  if (
    pathname === "/" ||
    CHINESE_PATHS.some((path) => isUnder(pathname, path))
  ) {
    return "zh";
  }
  return (
    STUDY_LANGUAGES.find(({ path }) => path && isUnder(pathname, path))?.id ||
    null
  );
}
