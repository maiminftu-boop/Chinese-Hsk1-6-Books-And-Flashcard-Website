"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import FlashcardDeck from "@/components/flashcards/flashcard-deck";
import { useLanguage } from "@/components/language/language-provider";
import { Mascot } from "@/components/ui/mascot";
import { loadCardsByKey } from "@/lib/data/load-cards";
import { useFlashcardLabels } from "@/lib/i18n/flashcard-labels";
import { usePersistentProgress } from "@/lib/progress/use-progress";
import { isDue } from "@/lib/progress/words";

const SESSION_SIZE = 50;

export default function ReviewView() {
  const { tr } = useLanguage();
  const label = useFlashcardLabels();
  const { progress, syncStatus } = usePersistentProgress();
  const [words, setWords] = useState(null);
  const [status, setStatus] = useState("idle");

  // Longest overdue first. The deck keeps its own copy of the progress, so
  // this list is read again from storage when the page is opened again.
  const dueKeys = useMemo(
    () =>
      Object.entries(progress.wordStats)
        .filter(([, stats]) => isDue(stats))
        .sort(([, a], [, b]) => a.nextReviewAt.localeCompare(b.nextReviewAt))
        .map(([key]) => key),
    [progress.wordStats],
  );
  const count = Math.min(dueKeys.length, SESSION_SIZE);

  const load = async () => {
    setStatus("loading");
    try {
      setWords(await loadCardsByKey(dueKeys.slice(0, SESSION_SIZE)));
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12" data-no-static-translate>
      <header>
        <Link
          href="/flashcards"
          className="text-sm font-bold text-teal-800 hover:underline"
        >
          ← {tr("flashcards")}
        </Link>
        <h1 className="mt-2 text-3xl font-black text-slate-950 sm:text-4xl">
          {label("reviewTitle")}
        </h1>
        <p className="mt-2 max-w-xl text-slate-600">{label("reviewText")}</p>
      </header>

      {words?.length ? (
        <FlashcardDeck
          words={words}
          showFilters={false}
          finishLinks={[{ href: "/flashcards", label: tr("flashcards") }]}
        />
      ) : syncStatus === "loading" ? (
        <p className="text-slate-600">{label("loading")}</p>
      ) : (
        <div className="space-y-4 rounded-[2rem] border-2 border-slate-200 bg-white p-6 sm:p-8">
          <Mascot
            level={3}
            mood={count ? "happy" : "sleep"}
            className="size-28"
          />
          <p className="text-xl font-black text-slate-950">
            {count
              ? label("dueCount", { n: dueKeys.length })
              : label("reviewNone")}
          </p>
          {count ? (
            <button
              type="button"
              onClick={load}
              disabled={status === "loading"}
              className="min-h-11 rounded-full bg-teal-700 px-6 text-sm font-black text-white transition hover:bg-teal-800 disabled:opacity-60"
            >
              {status === "loading"
                ? label("loading")
                : label("reviewStart", { n: count })}
            </button>
          ) : (
            <p className="max-w-lg text-slate-600">{label("reviewNoneText")}</p>
          )}
          {status === "error" ? (
            <p role="alert" className="text-sm font-bold text-rose-700">
              {label("reviewError")}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
