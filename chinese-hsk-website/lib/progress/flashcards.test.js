import assert from "node:assert/strict";
import test from "node:test";
import { applyRating, nextIntervalDays } from "./schedule.js";
import { createSession, moveCard, rateCard } from "./session.js";
import { defaultProgress, mergeProgress, sanitizeProgress } from "./storage.js";
import { hasWord, toggleWord, wordKey } from "./words.js";

const half = { id: "ban", level: 1, hanzi: "半" };
const edition = { id: "ban", level: 4, hanzi: "版" };
const DAY = 86400000;
const rate = (progress, word, quality, now) =>
  applyRating(progress, { word, key: wordKey(word), quality }, now);

test("words that share an id in different levels stay separate", () => {
  const progress = rate(defaultProgress(), edition, "Good", 0);
  const learned = new Set(progress.learnedWords);
  assert.equal(hasWord(learned, edition), true);
  assert.equal(hasWord(learned, half), false);
});

test("old entries get their level from the review history", () => {
  const progress = sanitizeProgress({
    learnedWords: ["ban", "ma"],
    wordStats: { ban: { lastQuality: "Good" } },
    reviewHistory: [{ wordId: "ban", level: 4 }],
  });
  assert.deepEqual(progress.learnedWords, ["4:ban", "ma"]);
  assert.deepEqual(Object.keys(progress.wordStats), ["4:ban"]);
  assert.deepEqual(sanitizeProgress(progress), progress);
});

test("an old favorite can still be removed", () => {
  assert.deepEqual(toggleWord(["ban"], half), []);
  assert.deepEqual(toggleWord([], half), ["1:ban"]);
});

test("the review gap grows only when a word is due", () => {
  let progress = rate(defaultProgress(), half, "Good", 0);
  assert.equal(progress.wordStats["1:ban"].intervalDays, 3);
  progress = rate(progress, half, "Good", 1000);
  assert.equal(progress.wordStats["1:ban"].intervalDays, 3);
  progress = rate(progress, half, "Good", 1000 + 3 * DAY);
  assert.equal(progress.wordStats["1:ban"].intervalDays, 7);
  progress = rate(progress, half, "Again", 20 * DAY);
  assert.equal(progress.wordStats["1:ban"].intervalDays, 0);
  assert.deepEqual(progress.learnedWords, []);
  assert.deepEqual(progress.hardWords, ["1:ban"]);
  assert.equal(nextIntervalDays("Good", progress.wordStats["1:ban"]), 1);
});

test("a forgotten card comes back and the session ends", () => {
  let session = createSession(["a", "b", "c", "d", "e", "f"]);
  session = rateCard(session, "Again");
  assert.deepEqual(session.queue, ["b", "c", "d", "e", "a", "f"]);
  for (let i = 0; i < 6; i++) session = rateCard(session, "Good");
  assert.deepEqual(session.queue, []);
  assert.deepEqual(session.missed, ["a"]);
  assert.equal(session.ratings.Good, 6);
});

test("the last card can be repeated and browsing wraps", () => {
  const session = rateCard(createSession(["a"]), "Again");
  assert.deepEqual(session.queue, ["a"]);
  assert.equal(moveCard(createSession(["a", "b"]), -1).index, 1);
  const last = rateCard(moveCard(createSession(["a", "b"]), 1), "Good");
  assert.equal(last.index, 0);
});

test("merging keeps the newest rating of each word", () => {
  const old = rate(defaultProgress(), half, "Hard", 0);
  const recent = rate(defaultProgress(), half, "Good", DAY);
  for (const merged of [
    mergeProgress(old, recent),
    mergeProgress(recent, old),
  ]) {
    assert.equal(merged.wordStats["1:ban"].lastQuality, "Good");
    assert.deepEqual(merged.hardWords, []);
    assert.equal(merged.reviewHistory.length, 2);
  }
});
