"use client";

import { PageHero } from "@/components/ui/level-hero";
import { Mascot } from "@/components/ui/mascot";
import { getStudyLanguage } from "@/lib/data/study-languages";
import { useStudyLabels } from "@/lib/i18n/study-labels";

// Dashboard of a language whose lessons have not been written.
export default function UpcomingLanguage({ id }) {
  const label = useStudyLabels();
  const language = getStudyLanguage(id);

  return (
    <div className="space-y-8 pb-8" data-no-static-translate>
      <PageHero
        title={label(id)}
        text={label(`${id}Text`)}
        mascot={language.mascot}
        mood="sleep"
      />
      <section>
        <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
          {label("levels")}
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {language.levels.map((level) => (
            <li
              key={level}
              className="flex items-center gap-3 rounded-3xl border-2 border-slate-200 bg-white p-4 sm:gap-4 sm:p-5"
            >
              <Mascot
                level={language.mascot}
                mood="sleep"
                className="size-12 opacity-60 sm:size-16"
              />
              <span>
                <span className="block text-2xl font-black text-slate-950">
                  {level}
                </span>
                <span className="block text-sm font-semibold text-slate-600">
                  {label("noLessons")}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
