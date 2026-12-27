"use client";

import { PageHero } from "@/components/ui/level-hero";
import { getStudyLanguage } from "@/lib/data/study-languages";
import { useStudyLabels } from "@/lib/i18n/study-labels";

// Dashboard heading of a language whose lessons have not been written.
export default function UpcomingLanguage({ id }) {
  const label = useStudyLabels();
  return (
    <div data-no-static-translate>
      <PageHero
        title={label(id)}
        text={label(`${id}Text`)}
        mascot={getStudyLanguage(id).mascot}
        mood="sleep"
      />
    </div>
  );
}
