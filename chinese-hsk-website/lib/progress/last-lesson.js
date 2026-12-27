// Remembers the last textbook lesson opened in this browser.
const KEY = "mandarin-flow-last-lesson";

export function readLastLesson() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function saveLastLesson(lesson) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lesson));
  } catch {}
}
