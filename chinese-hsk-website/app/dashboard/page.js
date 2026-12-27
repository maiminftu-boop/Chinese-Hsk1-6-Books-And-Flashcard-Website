import { cookies } from "next/headers";
import DashboardClient from "@/components/dashboard/dashboard-client";
import StudyLanguagePicker from "@/components/dashboard/study-language-picker";
import UpcomingLanguage from "@/components/dashboard/upcoming-language";
import { FrenchDashboard } from "@/components/french/french-lists";
import StudySections from "@/components/study/study-sections";
import {
  getManagedHskSummary,
  getManagedHskWords,
} from "@/lib/admin/course-words";
import { getFrenchSummaries } from "@/lib/data/french";
import { getStudyLanguage, STUDY_COOKIE } from "@/lib/data/study-languages";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }) {
  const { study } = await searchParams;
  const saved = (await cookies()).get(STUDY_COOKIE)?.value;
  const language = getStudyLanguage(study) || getStudyLanguage(saved);

  if (!language) return <StudyLanguagePicker />;
  return (
    <div className="space-y-8">
      <StudyLanguagePicker selected={language.id} />
      <StudySections id={language.id} />
      {language.id === "zh" ? <ChineseDashboard /> : null}
      {language.id === "fr"
        ? <FrenchDashboard lessons={getFrenchSummaries()} />
        : null}
      {language.ready ? null : <UpcomingLanguage id={language.id} />}
    </div>
  );
}

// Kept separate so the HSK word lists load only when Chinese is chosen.
async function ChineseDashboard() {
  const summaries = await getManagedHskSummary();
  const levelWords = await Promise.all(
    summaries.map(async (summary) => {
      const words = await getManagedHskWords(summary.level);
      return {
        level: summary.level,
        wordCount: summary.wordCount,
        wordIds: words.map((word) => word.id),
        words: words.map((word) => ({
          hanzi: word.hanzi,
          id: word.id,
          level: summary.level,
          meaning: word.meaning,
          pinyin: word.pinyin,
        })),
      };
    }),
  );
  return <DashboardClient levelWords={levelWords} summaries={summaries} />;
}
