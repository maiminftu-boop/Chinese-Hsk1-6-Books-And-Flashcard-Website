import { addLevelsToProgress } from "./words.js";

export const progressKey = "mandarin-flow-progress-v1";
export const progressUserKey = "mandarin-flow-user-id-v1";

// Far above what a learner reaches, so one account cannot fill the database.
export const MAX_REVIEWS = 8000;
export const MAX_LIST_ITEMS = 20000;
const MAX_TEXT = 200;

const REVIEW_FIELDS = [
  "hanzi",
  "level",
  "meaningEn",
  "pinyin",
  "wordId",
  "quality",
  "nextReviewAt",
  "reviewedAt",
];
const STATS_FIELDS = [
  "attempts",
  "hardReviews",
  "intervalDays",
  "lastQuality",
  "lastReviewedAt",
  "nextReviewAt",
];

export function defaultProgress() {
  return {
    learnedWords: [],
    favorites: [],
    reviewHistory: [],
    completedConversations: [],
    completedUnits: [],
    hardWords: [],
    wordStats: {},
    lastStudiedDate: null,
    dailyGoal: 15,
  };
}

export function sanitizeProgress(input) {
  const progress = input || {};
  const fallback = defaultProgress();
  return addLevelsToProgress({
    learnedWords: arrayOfStrings(progress.learnedWords),
    favorites: arrayOfStrings(progress.favorites),
    reviewHistory: Array.isArray(progress.reviewHistory)
      ? progress.reviewHistory
          .filter(isObject)
          .slice(-MAX_REVIEWS)
          .map((review) => pickFields(review, REVIEW_FIELDS))
      : fallback.reviewHistory,
    completedConversations: arrayOfStrings(progress.completedConversations),
    completedUnits: arrayOfStrings(progress.completedUnits),
    hardWords: arrayOfStrings(progress.hardWords),
    dailyGoal:
      typeof progress.dailyGoal === "number" && progress.dailyGoal > 0
        ? Math.min(progress.dailyGoal, 1000)
        : fallback.dailyGoal,
    wordStats: isObject(progress.wordStats)
      ? sanitizeWordStats(progress.wordStats)
      : fallback.wordStats,
    lastStudiedDate:
      typeof progress.lastStudiedDate === "string"
        ? progress.lastStudiedDate.slice(0, 40)
        : fallback.lastStudiedDate,
  });
}

export function getTodayReviewCount(reviewHistory = []) {
  const today = new Date().toISOString().slice(0, 10);
  return (Array.isArray(reviewHistory) ? reviewHistory : []).filter(
    (review) => String(review?.reviewedAt || "").slice(0, 10) === today,
  ).length;
}

export function mergeProgress(localProgress, remoteProgress) {
  const local = sanitizeProgress(localProgress);
  const remote = sanitizeProgress(remoteProgress);
  const reviewHistory = [...local.reviewHistory, ...remote.reviewHistory];
  const uniqueReviews = new Map();
  for (const review of reviewHistory) {
    const key = [
      review.wordId,
      review.quality,
      review.reviewedAt,
      review.nextReviewAt,
    ].join("|");
    uniqueReviews.set(key, review);
  }
  const wordStats = mergeWordStats(local.wordStats, remote.wordStats);
  return sanitizeProgress({
    learnedWords: unionStrings(local.learnedWords, remote.learnedWords),
    favorites: unionStrings(local.favorites, remote.favorites),
    completedConversations: unionStrings(
      local.completedConversations,
      remote.completedConversations,
    ),
    completedUnits: unionStrings(local.completedUnits, remote.completedUnits),
    // A word one device still lists as hard may since have been remembered.
    hardWords: unionStrings(local.hardWords, remote.hardWords).filter(
      (key) => !["Good", "Easy"].includes(wordStats[key]?.lastQuality),
    ),
    reviewHistory: [...uniqueReviews.values()].sort((a, b) =>
      String(a.reviewedAt || "").localeCompare(String(b.reviewedAt || "")),
    ),
    wordStats,
    dailyGoal: remote.dailyGoal || local.dailyGoal || 15,
    lastStudiedDate: latestDate(local.lastStudiedDate, remote.lastStudiedDate),
  });
}

function mergeWordStats(local, remote) {
  const merged = { ...remote };
  for (const [key, stats] of Object.entries(local)) {
    const other = merged[key];
    const isNewer =
      !other ||
      String(stats?.lastReviewedAt || "") >= String(other.lastReviewedAt || "");
    if (isNewer) merged[key] = stats;
  }
  return merged;
}

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function pickFields(source, fields) {
  const picked = {};
  for (const field of fields) {
    const value = source[field];
    if (typeof value === "string") picked[field] = value.slice(0, MAX_TEXT);
    else if (typeof value === "number") picked[field] = value;
  }
  return picked;
}

function sanitizeWordStats(wordStats) {
  return Object.fromEntries(
    Object.entries(wordStats)
      .filter(([key, stats]) => key.length <= MAX_TEXT && isObject(stats))
      .slice(-MAX_LIST_ITEMS)
      .map(([key, stats]) => [key, pickFields(stats, STATS_FIELDS)]),
  );
}

function arrayOfStrings(value) {
  return Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (item) => typeof item === "string" && item.length <= MAX_TEXT,
          ),
        ),
      ].slice(-MAX_LIST_ITEMS)
    : [];
}

function unionStrings(a, b) {
  return [...new Set([...arrayOfStrings(a), ...arrayOfStrings(b)])];
}

function latestDate(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  return new Date(a).getTime() >= new Date(b).getTime() ? a : b;
}
