"use client";

import AudioButton from "@/components/audio/audio-button";
import { frenchAudio } from "@/lib/audio/french";
import { useFrenchLabels } from "@/lib/i18n/french-labels";
import { usePersistentProgress } from "@/lib/progress/use-progress";
import { hasWord, toggleWord } from "@/lib/progress/words";

const asWord = (word) => ({ id: word.id, level: "fr" });

export function useFrenchLearned() {
  const { progress, saveProgress } = usePersistentProgress();
  const learned = new Set(progress.learnedWords);
  const isLearned = (word) => hasWord(learned, asWord(word));
  const setLearned = (word, value) => {
    if (isLearned(word) === value) return;
    saveProgress((current) => ({
      ...current,
      learnedWords: toggleWord(current.learnedWords, asWord(word)),
    }));
  };
  return { progress, isLearned, setLearned };
}

export function Gender({ value }) {
  const { label } = useFrenchLabels();
  if (!value) return null;
  const name = label(value === "m" ? "masculine" : "feminine");
  return (
    <abbr
      title={name}
      aria-label={name}
      className={`ms-2 rounded-full px-2 py-0.5 text-xs font-bold no-underline ${
        value === "m"
          ? "bg-blue-100 text-blue-950"
          : "bg-rose-100 text-rose-950"
      }`}
    >
      {value}
    </abbr>
  );
}

export default function FrenchWords({ groups }) {
  const { label, meaning } = useFrenchLabels();
  const { isLearned, setLearned } = useFrenchLearned();

  return (
    <div className="space-y-7">
      <p className="text-sm font-medium text-slate-600">{label("genderKey")}</p>
      {groups.map((group) => (
        <section key={group.title.en}>
          <h3 className="text-lg font-black text-slate-950">
            {meaning(group.title)}
          </h3>
          <ul className="mt-2 grid gap-x-8 md:grid-cols-2">
            {group.words.map((word) => (
              <li
                key={word.id}
                className="flex items-center gap-3 border-b border-slate-200 py-2.5"
              >
                <input
                  type="checkbox"
                  checked={isLearned(word)}
                  onChange={(event) => setLearned(word, event.target.checked)}
                  aria-label={`${label("markLearned")}: ${word.fr}`}
                  className="size-5 shrink-0 accent-teal-700"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-black text-slate-950">
                    <span lang="fr">{word.fr}</span>
                    <Gender value={word.gender} />
                  </span>
                  <span className="block text-sm font-medium text-slate-700">
                    {meaning(word)}
                  </span>
                </span>
                <AudioButton
                  src={frenchAudio(word)}
                  text={word.fr}
                  language="fr"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
