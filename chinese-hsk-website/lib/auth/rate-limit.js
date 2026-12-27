import { createHmac } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/db/supabase";
import { createMemoryLimiter } from "./memory-limiter.js";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

const LIMITS = {
  loginIp: { max: 30, seconds: 15 * MINUTE },
  loginAccountIp: { max: 8, seconds: 15 * MINUTE },
  loginAccount: { max: 100, seconds: HOUR },
  adminIp: { max: 10, seconds: 15 * MINUTE },
  adminAccount: { max: 50, seconds: HOUR },
  registerIp: { max: 20, seconds: HOUR },
  passwordUser: { max: 10, seconds: 15 * MINUTE },
  forgotIp: { max: 10, seconds: HOUR },
  forgotAccount: { max: 3, seconds: HOUR },
  resetIp: { max: 20, seconds: HOUR },
  contactIp: { max: 5, seconds: HOUR },
  analyticsIp: { max: 120, seconds: MINUTE },
};

const hitMemory = createMemoryLimiter();

export const TOO_MANY_ATTEMPTS =
  "Too many attempts. Please wait a few minutes and try again.";

// Vercel sets these headers itself, so visitors cannot choose their value.
export function getClientIp(request) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

// Counts one attempt for each [limit name, value] pair and returns false once
// any of them is over its limit. The counts live in the database because every
// server instance has its own memory. Until the SQL migration has been run, or
// while the database is down, each instance counts on its own.
export async function allowAttempt(checks) {
  for (const [name, value] of checks) {
    const { max, seconds } = LIMITS[name];
    const key = `${name}:${hashValue(value)}`;
    if (!hitMemory(key, max, seconds)) return false;
    if (!(await hitDatabase(key, max, seconds))) return false;
  }
  return true;
}

// For frequent, harmless events that are not worth a database call each.
export function allowInMemory(name, value) {
  const { max, seconds } = LIMITS[name];
  return hitMemory(`${name}:${hashValue(value)}`, max, seconds);
}

async function hitDatabase(key, max, seconds) {
  try {
    const { data, error } = await getSupabaseAdmin().rpc("hit_rate_limit", {
      p_key: key,
      p_max: max,
      p_seconds: seconds,
    });
    if (error) {
      console.warn("[RATE_LIMIT] Using memory only:", error.message);
      return true;
    }
    return data !== false;
  } catch {
    return true;
  }
}

// Emails and addresses are stored only as keyed hashes.
function hashValue(value) {
  return createHmac("sha256", process.env.AUTH_SECRET || "rate-limit")
    .update(
      String(value || "")
        .trim()
        .toLowerCase(),
    )
    .digest("hex")
    .slice(0, 32);
}
