"use client";

import Link from "next/link";
import { Mascot } from "@/components/ui/mascot";
import { STUDY_COOKIE, STUDY_LANGUAGES } from "@/lib/data/study-languages";
import { useStudyLabels } from "@/lib/i18n/study-labels";

const ONE_YEAR = 60 * 60 * 24 * 365;

function rememberLanguage(id) {
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available in every browser.
  document.cookie = `${STUDY_COOKIE}=${id}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

// Large cards until a language is chosen, then a compact row for switching.
export default function StudyLanguagePicker({ selected = null }) {
  const label = useStudyLabels();
  const Heading = selected ? "h2" : "h1";

  return (
    <section data-no-static-translate>
      <Heading
        className={`text-balance font-black leading-tight text-slate-950 ${
          selected ? "text-lg sm:text-xl" : "text-3xl sm:text-5xl"
        }`}
      >
        {label("question")}
      </Heading>
      {selected ? null : (
        <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
          {label("questionText")}
        </p>
      )}
      <ul
        className={
          selected
            ? "mt-3 grid grid-cols-3 gap-2 sm:gap-4"
            : "mt-6 grid gap-4 md:grid-cols-3"
        }
      >
        {STUDY_LANGUAGES.map((language) => {
          const active = language.id === selected;
          return (
            <li key={language.id} className="flex">
              <Link
                href={`/dashboard?study=${language.id}`}
                aria-current={active ? "page" : undefined}
                onClick={() => rememberLanguage(language.id)}
                className={`group flex w-full items-center border-4 transition focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700 ${
                  active
                    ? "border-slate-900"
                    : "border-transparent hover:border-slate-300"
                } ${
                  selected
                    ? "flex-col gap-1 rounded-3xl p-2 text-center sm:flex-row sm:gap-4 sm:p-3 sm:text-start"
                    : "gap-5 rounded-[2rem] p-5 text-start md:flex-col md:p-8 md:text-center"
                }`}
                style={{ backgroundColor: language.tint }}
              >
                <Mascot
                  level={language.mascot}
                  mood={active ? "cheer" : "happy"}
                  className={`hop-on-hover ${
                    selected ? "size-12 sm:size-16" : "size-24 md:size-36"
                  }`}
                />
                <span className="min-w-0">
                  <span
                    className={`block font-black leading-tight text-slate-950 ${
                      selected ? "text-sm sm:text-xl" : "text-2xl sm:text-3xl"
                    }`}
                  >
                    {label(language.id)}
                  </span>
                  <span
                    lang={language.htmlLang}
                    className={`block text-slate-700 ${
                      selected ? "text-xs sm:text-base" : "mt-1 text-lg"
                    }`}
                  >
                    {language.native}
                  </span>
                  {language.ready || selected ? null : (
                    <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-slate-700">
                      {label("noLessons")}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
