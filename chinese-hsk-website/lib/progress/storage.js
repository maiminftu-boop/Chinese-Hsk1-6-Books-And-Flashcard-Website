import { addLevelsToProgress } from "./words.js";

export const progressKey = "mandarin-flow-progress-v1";
export const progressUserKey = "mandarin-flow-user-id-v1";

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
      ? progress.reviewHistory.filter(Boolean)
      : fallback.reviewHistory,
    completedConversations: arrayOfStrings(progress.completedConversations),
    completedUnits: arrayOfStrings(progress.completedUnits),
    hardWords: arrayOfStrings(progress.hardWords),
    dailyGoal:
      typeof progress.dailyGoal === "number" && progress.dailyGoal > 0
        ? progress.dailyGoal
        : fallback.dailyGoal,
    wordStats:
      progress.wordStats &&
      typeof progress.wordStats === "object" &&
      !Array.isArray(progress.wordStats)
        ? progress.wordStats
        : fallback.wordStats,
    lastStudiedDate:
      typeof progress.lastStudiedDate === "string"
        ? progress.lastStudiedDate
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

function arrayOfStrings(value) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item) => typeof item === "string"))]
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
