const DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS = 180;

// Days until the next review. The gap grows each time a word is remembered when
// it is due. Early repeats keep the current gap, so clicking through a deck
// several times in one day does not push words months away.
export function nextIntervalDays(quality, stats, now = Date.now()) {
  if (quality === "Again") return 0;
  const lapsed = stats?.lastQuality === "Again";
  const previous = lapsed ? 0 : previousInterval(stats);
  if (lapsed) return quality === "Easy" ? 3 : 1;
  if (quality === "Hard") return Math.max(1, Math.round(previous / 2));

  const base = quality === "Easy" ? 7 : 3;
  if (!previous) return base;
  const early = new Date(stats.nextReviewAt).getTime() > now;
  if (early) return Math.max(previous, base);
  const growth = quality === "Easy" ? 3 : 2.2;
  return Math.min(MAX_DAYS, Math.max(base, Math.round(previous * growth)));
}

export function applyRating(
  progress,
  { word, key, quality },
  now = Date.now(),
) {
  const stats = progress.wordStats?.[key] || progress.wordStats?.[word.id];
  const intervalDays = nextIntervalDays(quality, stats, now);
  const reviewedAt = new Date(now).toISOString();
  const nextReviewAt = new Date(now + intervalDays * DAY).toISOString();
  const remembered = quality === "Good" || quality === "Easy";
  const without = (list = []) =>
    list.filter((item) => item !== key && item !== word.id);

  const learnedWords = without(progress.learnedWords);
  const hardWords = without(progress.hardWords);
  const wasLearned =
    learnedWords.length !== (progress.learnedWords || []).length;
  if (remembered || (wasLearned && quality === "Hard")) learnedWords.push(key);
  if (!remembered) hardWords.push(key);

  const wordStats = { ...(progress.wordStats || {}) };
  delete wordStats[word.id];
  wordStats[key] = {
    ...stats,
    attempts: (stats?.attempts || 0) + 1,
    hardReviews: (stats?.hardReviews || 0) + (remembered ? 0 : 1),
    intervalDays,
    lastQuality: quality,
    lastReviewedAt: reviewedAt,
    nextReviewAt,
  };

  return {
    ...progress,
    learnedWords,
    hardWords,
    wordStats,
    lastStudiedDate: reviewedAt,
    reviewHistory: [
      ...(progress.reviewHistory || []),
      {
        hanzi: word.hanzi,
        level: word.level || word.hskLevel,
        meaningEn: word.meaning?.en || "",
        pinyin: word.pinyin,
        wordId: word.id,
        quality,
        nextReviewAt,
        reviewedAt,
      },
    ],
  };
}

function previousInterval(stats) {
  if (!stats?.nextReviewAt || !stats.lastReviewedAt) return 0;
  if (typeof stats.intervalDays === "number") return stats.intervalDays;
  const gap = new Date(stats.nextReviewAt) - new Date(stats.lastReviewedAt);
  return Math.max(0, Math.round(gap / DAY)) || 0;
}
