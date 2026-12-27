// One study session. Cards leave the queue when they are rated, and a card
// rated "Again" comes back a few cards later.
const AGAIN_GAP = 4;

export function createSession(keys) {
  return {
    queue: [...keys],
    index: 0,
    total: keys.length,
    ratings: { Again: 0, Hard: 0, Good: 0, Easy: 0 },
    missed: [],
  };
}

export function rateCard(session, quality) {
  const key = session.queue[session.index];
  if (!key) return session;
  const queue = session.queue.filter((_, i) => i !== session.index);
  const again = quality === "Again";
  if (again) {
    queue.splice(Math.min(session.index + AGAIN_GAP, queue.length), 0, key);
  }
  return {
    ...session,
    queue,
    index: session.index < queue.length ? session.index : 0,
    ratings: { ...session.ratings, [quality]: session.ratings[quality] + 1 },
    missed:
      (again || quality === "Hard") && !session.missed.includes(key)
        ? [...session.missed, key]
        : session.missed,
  };
}

export function moveCard(session, step) {
  const size = session.queue.length;
  if (!size) return session;
  return { ...session, index: (session.index + step + size) % size };
}

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
