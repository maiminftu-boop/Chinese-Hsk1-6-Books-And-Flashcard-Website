import assert from "node:assert/strict";
import test from "node:test";
import { buildResetEmail, getSiteUrl } from "./reset-email.js";

test("the link uses the configured site address", () => {
  assert.equal(getSiteUrl({ SITE_URL: "https://a.com/x" }), "https://a.com");
  const vercel = {
    VERCEL_PROJECT_PRODUCTION_URL: "site.vercel.app",
    VERCEL_BRANCH_URL: "branch.vercel.app",
  };
  assert.equal(
    getSiteUrl({ ...vercel, VERCEL_ENV: "production" }),
    "https://site.vercel.app",
  );
  assert.equal(
    getSiteUrl({ ...vercel, VERCEL_ENV: "preview" }),
    "https://branch.vercel.app",
  );
  const mail = buildResetEmail("abc", "vi", "https://a.com");
  assert.match(mail.text, /https:\/\/a\.com\/reset-password#abc/);
});
