"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language/language-provider";
import { Mascot } from "@/components/ui/mascot";
import { getStudyLanguage } from "@/lib/data/study-languages";
import { useStudyLabels } from "@/lib/i18n/study-labels";

// One section of a language, with a tab for each level. `level` is null for a
// section that is not split by level.
export default function LevelSection({ languageId, section, level, children }) {
  const { tr } = useLanguage();
  const label = useStudyLabels();
  const language = getStudyLanguage(languageId);

  return (
    <div className="space-y-6 pb-10" data-no-static-translate>
      <header>
        <Link
          href={`/dashboard?study=${languageId}`}
          className="font-bold text-teal-800 hover:underline"
        >
          ← {label("backToDashboard")}
        </Link>
        <h1 className="mt-3 text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
          {label(languageId)}: {tr(section).toLowerCase()}
        </h1>
      </header>

      {level ? (
        <nav aria-label={label("chooseLevel")}>
          <ul className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-6">
            {language.levels.map((item) => {
              const active = item === level;
              return (
                <li key={item} className="flex">
                  <Link
                    href={`${language.sections[section]}/${item.toLowerCase()}`}
                    aria-current={active ? "page" : undefined}
                    scroll={false}
                    className={`flex w-full flex-col rounded-3xl border-4 px-3 py-3 text-center transition focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700 ${
                      active
                        ? "border-slate-900"
                        : "border-transparent hover:border-slate-300"
                    }`}
                    style={{ backgroundColor: language.tint }}
                  >
                    <span className="text-2xl font-black text-slate-950">
                      {item}
                    </span>
                    <span className="text-sm font-semibold leading-snug text-slate-700">
                      {label(item)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}

      {children || (
        <section className="flex flex-col items-center rounded-[2rem] border-2 border-slate-200 bg-white px-6 py-10 text-center">
          <Mascot level={language.mascot} mood="sleep" className="size-28" />
          <h2 className="mt-3 text-2xl font-black text-slate-950">
            {level
              ? `${level}: ${label("noLessons").toLowerCase()}`
              : label("noLessons")}
          </h2>
          <p className="mt-1 font-medium text-slate-700">
            {label("emptyText")}
          </p>
        </section>
      )}
    </div>
  );
}
