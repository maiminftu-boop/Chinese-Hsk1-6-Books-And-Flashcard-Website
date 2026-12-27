import hsk2 from "@/source-data/workbook/hsk-2.json";
import hsk3 from "@/source-data/workbook/hsk-3.json";

// Built by scripts/workbook/build.py. Only the New HSK books have one.
const files = { "hsk-2": hsk2, "hsk-3": hsk3 };

export const getWorkbookLesson = (bookId, number) =>
  files[bookId]?.[String(number)] || null;
