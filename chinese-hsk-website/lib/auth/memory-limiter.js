const MAX_KEYS = 10000;

export function createMemoryLimiter() {
  const counters = new Map();

  return function hit(key, max, seconds, now = Date.now()) {
    let counter = counters.get(key);
    if (!counter || counter.resetAt <= now) {
      if (counters.size >= MAX_KEYS) dropOld(counters, now);
      counter = { hits: 0, resetAt: now + seconds * 1000 };
      counters.set(key, counter);
    }
    counter.hits += 1;
    return counter.hits <= max;
  };
}

function dropOld(counters, now) {
  for (const [key, counter] of counters) {
    if (counter.resetAt <= now) counters.delete(key);
  }
  // Still full: forget the oldest entries so memory stays bounded.
  for (const key of counters.keys()) {
    if (counters.size < MAX_KEYS) break;
    counters.delete(key);
  }
}
