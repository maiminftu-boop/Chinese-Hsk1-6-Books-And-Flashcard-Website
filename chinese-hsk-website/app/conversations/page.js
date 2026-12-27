import ConversationsView from "@/components/conversations/conversations-view";
import { getReadyLessonCounts } from "@/lib/admin/course-lessons";
import { getBoyaSummaries } from "@/lib/data/boya";
import { HSK_LEVELS } from "@/lib/data/schema";

export const revalidate = 300;

export default async function ConversationsPage() {
  const counts = await getReadyLessonCounts();
  return (
    <ConversationsView
      boyaBooks={getBoyaSummaries()}
      levels={HSK_LEVELS.map((level) => ({
        level,
        lessonCount: counts[level],
      }))}
    />
  );
}
