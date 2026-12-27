"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language/language-provider";
import { studyModes } from "@/components/study/study-modes";
import { getStudyLanguage } from "@/lib/data/study-languages";
import { useSectionNote, useStudyLabels } from "@/lib/i18n/study-labels";

const TILE =
  "flex h-full items-center gap-4 rounded-3xl border-2 border-slate-200 bg-white p-4 sm:p-5";

// The study sections of one language, shown under the language picker.
export default function StudySections({ id }) {
  const { tr } = useLanguage();
  const label = useStudyLabels();
  const note = useSectionNote();
  const { sections, tint } = getStudyLanguage(id);

  return (
    <section data-no-static-translate>
      <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
        {label(`${id}Learn`)}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {studyModes.map((mode) => {
          const href = sections[mode.labelKey];
          const body = (
            <>
              <span
                className="grid size-12 shrink-0 place-items-center rounded-2xl text-slate-800"
                style={{ backgroundColor: tint }}
              >
                {mode.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-black leading-tight text-slate-950">
                  {tr(mode.labelKey)}
                </span>
                <span className="mt-0.5 block text-sm font-semibold leading-snug text-slate-600">
                  {note(id, mode)}
                </span>
              </span>
            </>
          );
          return (
            <li key={mode.labelKey}>
              {href ? (
                <Link
                  href={href}
                  className={`${TILE} transition hover:border-teal-300 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700`}
                >
                  {body}
                </Link>
              ) : (
                <div className={TILE}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
