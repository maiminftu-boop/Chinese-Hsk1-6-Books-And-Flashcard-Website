"use client";

import Link from "next/link";
import {
  Localized,
  useLanguage,
} from "@/components/language/language-provider";
import { Mascot, snacks } from "@/components/ui/mascot";
import { getLevelScene, getLevelTone } from "@/lib/i18n/dictionaries";

export default function LevelCard({ summary }) {
  const { lang } = useLanguage();
  const snack = snacks[summary.level] || snacks[1];

  return (
    <Link
      href={`/hsk/${summary.level}`}
      className="group flex h-full flex-col rounded-[2rem] p-6 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal-700"
      style={{ backgroundColor: snack.tint }}
    >
      <span className="flex items-start justify-between gap-4">
        <span className="min-w-0">
          <span className="block text-lg font-black text-slate-700">
            HSK {summary.level}
          </span>
          <span className="block text-2xl font-black leading-tight text-slate-950">
            {getLevelScene(summary.level, lang)}
          </span>
        </span>
        <Mascot level={summary.level} className="hop-on-hover size-24" />
      </span>
      <span className="mt-2 font-medium text-slate-700">
        {getLevelTone(summary.level, lang)}
      </span>
      <span className="mt-auto flex items-center justify-between gap-3 pt-6">
        <span className="font-bold text-slate-800">
          {summary.wordCount} <Localized k="words" />
        </span>
        <span className="rounded-full bg-white px-4 py-2 text-sm font-black text-teal-800">
          <Localized k="startLearning" />
        </span>
      </span>
    </Link>
  );
}
