// Word ids are only unique inside one HSK level ("ban" is 半 in HSK 1 and 版 in
// HSK 4), so saved progress uses "level:id". Entries saved before this change
// have no level and are still recognised.
export function wordKey(word, fallbackLevel) {
  const level = word?.level || word?.hskLevel || fallbackLevel;
  return level ? `${level}:${word.id}` : String(word?.id || "");
}

export function hasWord(set, word, fallbackLevel) {
  return set.has(wordKey(word, fallbackLevel)) || set.has(word.id);
}

export function getWordStats(wordStats = {}, word, fallbackLevel) {
  return wordStats[wordKey(word, fallbackLevel)] || wordStats[word.id] || null;
}

export function toggleWord(list = [], word, fallbackLevel) {
  const set = new Set(list);
  if (hasWord(set, word, fallbackLevel)) {
    set.delete(wordKey(word, fallbackLevel));
    set.delete(word.id);
  } else {
    set.add(wordKey(word, fallbackLevel));
  }
  return [...set];
}

export function isDue(stats, now = Date.now()) {
  return Boolean(
    stats?.nextReviewAt && new Date(stats.nextReviewAt).getTime() <= now,
  );
}

// Adds the level to old entries when the review history shows which level the
// learner was studying.
export function addLevelsToProgress(progress) {
  const levelsById = new Map();
  for (const review of progress.reviewHistory) {
    if (!review?.wordId || !review.level) continue;
    if (!levelsById.has(review.wordId))
      levelsById.set(review.wordId, new Set());
    levelsById.get(review.wordId).add(review.level);
  }
  const keysFor = (id) =>
    id.includes(":") || !levelsById.has(id)
      ? [id]
      : [...levelsById.get(id)].map((level) => `${level}:${id}`);
  const wordStats = {};
  for (const [id, stats] of Object.entries(progress.wordStats)) {
    for (const key of keysFor(id)) {
      if (key === id || !progress.wordStats[key]) wordStats[key] = stats;
    }
  }
  return {
    ...progress,
    learnedWords: [...new Set(progress.learnedWords.flatMap(keysFor))],
    hardWords: [...new Set(progress.hardWords.flatMap(keysFor))],
    wordStats,
  };
}
