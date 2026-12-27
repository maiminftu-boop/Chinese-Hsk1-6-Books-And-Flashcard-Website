// Workbook answers are kept in this browser, one entry for each lesson.
const key = (lessonId) => `mandarin-flow-workbook-${lessonId}`;

export function readWorkbook(lessonId) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key(lessonId)));
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

export function saveWorkbook(lessonId, answers) {
  try {
    window.localStorage.setItem(key(lessonId), JSON.stringify(answers));
  } catch {}
}

// Capitals, spacing and curly apostrophes do not count as mistakes.
const normalize = (text) =>
  String(text).toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ").trim();

export function isWorkbookAnswerRight(item, answer) {
  if (answer === undefined) return false;
  if (item.words) return item.answers.includes(answer);
  if (item.answer) return normalize(item.answer) === normalize(answer);
  return item.answerIndex === answer;
}
