"use client";

import Link from "next/link";
import { useState } from "react";
import AudioButton from "@/components/audio/audio-button";
import { Gender, useFrenchLearned } from "@/components/french/french-words";
import { Mascot } from "@/components/ui/mascot";
import { frenchAudio } from "@/lib/audio/french";
import { useFrenchLabels } from "@/lib/i18n/french-labels";

// Cards marked "not yet" go back to the end of the pile.
export default function FrenchDeck({ words, title, lessonHref }) {
  const { label, meaning } = useFrenchLabels();
  const { setLearned } = useFrenchLearned();
  const [pile, setPile] = useState(words);
  const [flipped, setFlipped] = useState(false);
  const card = pile[0];

  const answer = (known) => {
    setLearned(card, known);
    setPile(known ? pile.slice(1) : [...pile.slice(1), card]);
    setFlipped(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-10" data-no-static-translate>
      <header>
        <Link
          href={lessonHref}
          className="font-bold text-teal-800 hover:underline"
        >
          ← {label("toLesson")}
        </Link>
        <h1
          lang="fr"
          className="mt-3 text-3xl font-black leading-tight text-slate-950 sm:text-4xl"
        >
          {title}
        </h1>
        <p aria-live="polite" className="mt-1 font-semibold text-slate-700">
          {label("left", { n: pile.length })}
        </p>
      </header>

      {card ? (
        <>
          <button
            type="button"
            onClick={() => setFlipped(!flipped)}
            className="flex min-h-72 w-full flex-col items-center justify-center gap-3 rounded-[2rem] border-4 border-slate-900 bg-[#fff0c4] p-6 text-center focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
          >
            <span className="text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
              <span lang="fr">{card.fr}</span>
              <Gender value={card.gender} />
            </span>
            {flipped ? (
              <span className="text-xl font-semibold text-slate-800 sm:text-2xl">
                {meaning(card)}
              </span>
            ) : (
              <span className="font-medium text-slate-700">
                {label("flip")}
              </span>
            )}
          </button>
          <div className="flex justify-center">
            <AudioButton
              src={frenchAudio(card)}
              text={card.fr}
              language="fr"
              caption={label("listen")}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => answer(false)}
              className="min-h-14 rounded-3xl bg-rose-600 font-black text-white hover:bg-rose-700"
            >
              {label("again")}
            </button>
            <button
              type="button"
              onClick={() => answer(true)}
              className="min-h-14 rounded-3xl bg-teal-700 font-black text-white hover:bg-teal-800"
            >
              {label("known")}
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border-2 border-slate-200 bg-white p-8 text-center">
          <Mascot level="croissant" mood="cheer" className="size-28" />
          <p className="text-xl font-black text-slate-950">
            {label("deckDone")}
          </p>
          <button
            type="button"
            onClick={() => setPile(words)}
            className="min-h-11 rounded-full bg-teal-700 px-6 font-black text-white"
          >
            {label("restart")}
          </button>
        </div>
      )}
    </div>
  );
}
