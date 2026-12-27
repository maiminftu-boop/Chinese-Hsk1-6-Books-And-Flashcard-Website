import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_LIST_ITEMS,
  MAX_REVIEWS,
  sanitizeProgress,
} from "../progress/storage.js";
import { createMemoryLimiter } from "./memory-limiter.js";
import { getPageError } from "./messages.js";
import { getSafeRedirectPath } from "./redirect.js";

test("redirects stay on this site", () => {
  for (const target of [
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/.//evil.com",
    "javascript:alert(1)",
    "/\t/evil.com",
    ["/a", "/b"],
    undefined,
  ]) {
    assert.equal(getSafeRedirectPath(target), "/dashboard");
  }
  assert.equal(
    getSafeRedirectPath("/french/books/a1?x=1"),
    "/french/books/a1?x=1",
  );
});

test("pages show only known error messages", () => {
  assert.equal(getPageError("Call 0900 to unlock your account"), "");
  assert.equal(
    getPageError("Invalid email or password."),
    "Invalid email or password.",
  );
});

test("attempts are refused over the limit and allowed after the window", () => {
  const hit = createMemoryLimiter();
  assert.equal(hit("a", 2, 60, 0), true);
  assert.equal(hit("a", 2, 60, 1), true);
  assert.equal(hit("a", 2, 60, 2), false);
  assert.equal(hit("b", 2, 60, 2), true);
  assert.equal(hit("a", 2, 60, 60000), true);
});

test("oversized progress is trimmed and keeps the newest reviews", () => {
  const review = (n) => ({
    wordId: "ban",
    level: 1,
    quality: "Good",
    reviewedAt: String(n),
    junk: "x".repeat(1000),
  });
  const saved = sanitizeProgress({
    reviewHistory: Array.from({ length: MAX_REVIEWS + 5 }, (_, n) => review(n)),
    learnedWords: Array.from(
      { length: MAX_LIST_ITEMS + 5 },
      (_, n) => `1:${n}`,
    ),
    favorites: ["x".repeat(5000), "1:ok"],
    wordStats: {
      "1:ban": { attempts: 2, junk: "x".repeat(5000) },
      bad: "text",
    },
  });
  assert.equal(saved.reviewHistory.length, MAX_REVIEWS);
  assert.equal(saved.reviewHistory.at(-1).reviewedAt, String(MAX_REVIEWS + 4));
  assert.equal("junk" in saved.reviewHistory[0], false);
  assert.equal(saved.learnedWords.length, MAX_LIST_ITEMS);
  assert.deepEqual(saved.favorites, ["1:ok"]);
  assert.deepEqual(saved.wordStats, { "1:ban": { attempts: 2 } });
  assert.deepEqual(sanitizeProgress(saved), saved);
});
