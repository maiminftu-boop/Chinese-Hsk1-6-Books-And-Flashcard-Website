"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import AudioButton from "@/components/audio/audio-button";
import { useLanguage } from "@/components/language/language-provider";
import { Mascot } from "@/components/ui/mascot";
import { speakChinese } from "@/lib/audio/speak";
import { useFlashcardLabels } from "@/lib/i18n/flashcard-labels";
import { applyRating, nextIntervalDays } from "@/lib/progress/schedule";
import {
  createSession,
  moveCard,
  rateCard,
  shuffle,
} from "@/lib/progress/session";
import { usePersistentProgress } from "@/lib/progress/use-progress";
import {
  getWordStats,
  hasWord,
  isDue,
  toggleWord,
  wordKey,
} from "@/lib/progress/words";

const FILTERS = ["all", "due", "unlearned", "hard", "favorites"];
const MODES = ["recognition", "recall", "listening"];
const RATINGS = [
  { quality: "Again", label: "again", color: "bg-rose-600 hover:bg-rose-700" },
  {
    quality: "Hard",
    label: "hardRating",
    color: "bg-amber-600 hover:bg-amber-700",
  },
  { quality: "Good", label: "good", color: "bg-teal-700 hover:bg-teal-800" },
  { quality: "Easy", label: "easy", color: "bg-slate-900 hover:bg-slate-950" },
];
const SETTINGS_KEY = "mandarin_flow_flashcard_settings";
const DEFAULT_SETTINGS = { mode: "recognition", rate: 1, autoplay: false };

function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(SETTINGS_KEY));
      if (saved && MODES.includes(saved.mode)) {
        setSettings({ ...DEFAULT_SETTINGS, ...saved });
      }
    } catch {}
  }, []);
  const update = (change) => {
    const next = { ...settings, ...change };
    setSettings(next);
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {}
  };
  return [settings, update];
}

const keysOf = (words) => words.map((word) => wordKey(word));

export default function FlashcardDeck({
  words = [],
  finishLinks = [],
  showFilters = true,
}) {
  const { lang } = useLanguage();
  const label = useFlashcardLabels();
  const { progress, saveProgress, isGuest, syncStatus } =
    usePersistentProgress();
  const [settings, updateSettings] = useSettings();
  const [filter, setFilter] = useState("all");
  const [deckWords, setDeckWords] = useState(words);
  const [session, setSession] = useState(() => createSession(keysOf(words)));
  const [flipped, setFlipped] = useState(false);
  const touchStart = useRef(null);
  const isArabic = lang === "ar";

  const start = (keys) => {
    setSession(createSession(keys));
    setFlipped(false);
  };
  if (deckWords !== words) {
    setDeckWords(words);
    setFilter("all");
    start(keysOf(words));
  }

  const wordByKey = useMemo(
    () => new Map(words.map((word) => [wordKey(word), word])),
    [words],
  );
  const groups = useMemo(() => {
    const learned = new Set(progress.learnedWords);
    const hard = new Set(progress.hardWords);
    const favorites = new Set(progress.favorites);
    return {
      all: words,
      due: words.filter((w) => isDue(getWordStats(progress.wordStats, w))),
      unlearned: words.filter((w) => !hasWord(learned, w)),
      hard: words.filter((w) => hasWord(hard, w)),
      favorites: words.filter((w) => hasWord(favorites, w)),
      learned,
      favoriteSet: favorites,
    };
  }, [words, progress]);

  const word = wordByKey.get(session.queue[session.index]) || null;
  const stats = word ? getWordStats(progress.wordStats, word) : null;
  const done = session.total - session.queue.length;

  const chooseFilter = (name) => {
    setFilter(name);
    start(keysOf(groups[name]));
  };
  const flip = () => setFlipped((value) => !value);
  const browse = (step) => {
    setFlipped(false);
    setSession((current) => moveCard(current, step));
  };
  const rate = (quality) => {
    if (!word || syncStatus === "loading") return;
    const key = wordKey(word);
    saveProgress((current) => applyRating(current, { word, key, quality }));
    setSession((current) => rateCard(current, quality));
    setFlipped(false);
  };
  const playWord = () => speakChinese(word?.hanzi, { rate: settings.rate });

  // The card counter changes on every new card, including a card that comes
  // straight back after "Again".
  const reviewed = Object.values(session.ratings).reduce((a, b) => a + b, 0);
  const cardId = word ? `${wordKey(word)}-${reviewed}` : null;
  const wantsSound = settings.autoplay || settings.mode === "listening";
  const sound = useRef({});
  useEffect(() => {
    sound.current = { text: word?.hanzi, rate: settings.rate };
  });
  const speakOnFront = wantsSound && settings.mode !== "recall";
  useEffect(() => {
    if (cardId && speakOnFront) {
      speakChinese(sound.current.text, { rate: sound.current.rate });
    }
  }, [cardId, speakOnFront]);
  useEffect(() => {
    if (flipped && settings.autoplay && settings.mode === "recall") {
      speakChinese(sound.current.text, { rate: sound.current.rate });
    }
  }, [flipped, settings.autoplay, settings.mode]);

  // On a phone, bring the whole card into view when it opens.
  const cardRef = useRef(null);
  useEffect(() => {
    if (flipped && window.innerWidth < 768) {
      cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [flipped]);

  const onKey = useRef(null);
  const handleKey = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || !word) return;
    const tag = event.target?.tagName;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
    // Let a focused control handle its own Space and Enter.
    const onControl =
      event.target?.closest?.("a, button") &&
      !event.target.closest("[data-flashcard]");
    if ((event.code === "Space" || event.code === "Enter") && !onControl) {
      event.preventDefault();
      flip();
    } else if (event.code === "ArrowRight") {
      browse(1);
    } else if (event.code === "ArrowLeft") {
      browse(-1);
    } else if (event.key.toLowerCase() === "p") {
      playWord();
    } else if (["1", "2", "3", "4"].includes(event.key)) {
      if (flipped) rate(RATINGS[Number(event.key) - 1].quality);
      else setFlipped(true);
    }
  };
  useEffect(() => {
    onKey.current = handleKey;
  });
  useEffect(() => {
    const handle = (event) => onKey.current?.(event);
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  const handleTouchEnd = (event) => {
    const from = touchStart.current;
    touchStart.current = null;
    if (!from) return;
    const { clientX, clientY } = event.changedTouches[0];
    const x = clientX - from.x;
    const y = clientY - from.y;
    if (Math.abs(x) >= 50 && Math.abs(x) > Math.abs(y) * 1.4) {
      browse(x < 0 ? 1 : -1);
    }
  };

  return (
    <div className="space-y-4" data-no-static-translate>
      {showFilters ? (
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.filter(
            (name) =>
              name === "all" || name === filter || groups[name].length > 0,
          ).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => chooseFilter(name)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                filter === name
                  ? "border-teal-700 bg-teal-700 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {label(name)} {groups[name].length}
            </button>
          ))}
        </div>
      ) : null}

      <DeckSettings
        settings={settings}
        onChange={(change) => {
          if (change.mode) setFlipped(false);
          updateSettings(change);
        }}
        onShuffle={() => {
          setFlipped(false);
          setSession((current) => ({
            ...current,
            queue: shuffle(current.queue),
            index: 0,
          }));
        }}
        label={label}
      />

      {word ? (
        <>
          <div ref={cardRef} className="relative scroll-mt-32 pt-1">
            <Mascot
              level={word.level}
              mood={flipped ? "happy" : "think"}
              className="absolute -top-[3.4rem] right-5 size-16 md:left-[56%] md:right-auto"
            />
            <div className="relative overflow-hidden rounded-[2rem] border-2 border-slate-200 bg-white">
              <div
                className="h-1.5 bg-slate-100"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={session.total}
                aria-valuenow={done}
              >
                <div
                  className="h-full bg-teal-600 transition-all duration-300"
                  style={{ width: `${(done / session.total) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 pt-3 text-xs font-bold text-slate-500">
                <span className="flex items-center gap-2">
                  <span className="tabular-nums">
                    {session.queue.length} {label("left")}
                  </span>
                  {hasWord(groups.learned, word) ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800">
                      {label("learned")}
                    </span>
                  ) : null}
                </span>
                <FavoriteButton
                  active={hasWord(groups.favoriteSet, word)}
                  label={label}
                  onClick={() =>
                    saveProgress((current) => ({
                      ...current,
                      favorites: toggleWord(current.favorites, word),
                    }))
                  }
                />
              </div>

              <button
                type="button"
                data-flashcard
                onClick={flip}
                onTouchStart={(event) => {
                  const { clientX, clientY } = event.touches[0];
                  touchStart.current = { x: clientX, y: clientY };
                }}
                onTouchEnd={handleTouchEnd}
                className="flex min-h-72 w-full cursor-pointer touch-pan-y select-none flex-col justify-center px-4 pb-6 pt-2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-teal-600 sm:min-h-80 sm:px-8"
              >
                {flipped ? (
                  <CardBack word={word} isArabic={isArabic} label={label} />
                ) : (
                  <CardFront
                    word={word}
                    mode={settings.mode}
                    isArabic={isArabic}
                    label={label}
                  />
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2 border-t border-slate-100 px-3 py-3">
                <StepButton
                  onClick={() => browse(-1)}
                  title={label("previous")}
                >
                  ←
                </StepButton>
                {flipped || settings.mode !== "recall" ? (
                  <AudioButton
                    src={word.audio?.word}
                    text={word.hanzi}
                    playbackRate={settings.rate}
                    label={label("playWord")}
                    caption={label("playWord")}
                  />
                ) : null}
                {flipped && word.example?.hanzi ? (
                  <AudioButton
                    src={word.audio?.example}
                    text={word.example.hanzi}
                    playbackRate={settings.rate}
                    label={label("playExample")}
                    caption={label("playExample")}
                  />
                ) : null}
                <StepButton onClick={() => browse(1)} title={label("next")}>
                  →
                </StepButton>
              </div>
            </div>
          </div>

          <div className="sticky bottom-3 z-10 rounded-2xl shadow-lg md:static md:shadow-none">
            {flipped ? (
              <div className="grid grid-cols-4 gap-2" dir="ltr">
                {RATINGS.map(({ quality, label: name, color }) => {
                  const days = nextIntervalDays(quality, stats);
                  return (
                    <button
                      key={quality}
                      type="button"
                      onClick={() => rate(quality)}
                      className={`min-h-14 rounded-2xl px-1 py-2 text-center text-white transition active:scale-[0.98] ${color}`}
                    >
                      <span className="block text-sm font-black">
                        {label(name)}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-medium leading-tight opacity-90">
                        {days ? label("days", { n: days }) : label("soon")}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={flip}
                className="min-h-14 w-full rounded-2xl bg-slate-900 text-sm font-black text-white transition hover:bg-slate-950 active:scale-[0.99]"
              >
                {label("showAnswer")}
              </button>
            )}
          </div>
          <p className="hidden text-center text-xs text-slate-500 md:block">
            {label("keys")}
          </p>
        </>
      ) : (
        <SessionEnd
          session={session}
          label={label}
          finishLinks={finishLinks}
          onMissed={() => start(session.missed)}
          onRestart={() => chooseFilter("all")}
        />
      )}

      {isGuest && syncStatus === "guest" ? (
        <p className="text-center text-xs text-slate-500">
          {label("guestNote")}{" "}
          <Link href="/login" className="font-bold text-teal-800 underline">
            {label("logIn")}
          </Link>
        </p>
      ) : null}
    </div>
  );
}

function DeckSettings({ settings, onChange, onShuffle, label }) {
  const pill =
    "shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition";
  const on = "border-teal-600 bg-teal-50 text-teal-900";
  const off = "border-slate-200 bg-white text-slate-600 hover:border-slate-300";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={settings.mode === mode}
            onClick={() => onChange({ mode })}
            className={`rounded-md px-2 py-1.5 text-xs font-bold transition sm:px-3 ${
              settings.mode === mode
                ? "bg-white text-teal-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {label(mode)}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5">
        <button
          type="button"
          aria-pressed={settings.autoplay}
          onClick={() => onChange({ autoplay: !settings.autoplay })}
          className={`${pill} ${settings.autoplay ? on : off}`}
        >
          {label("autoplay")}
        </button>
        <button
          type="button"
          title={label("speed")}
          aria-label={`${label("speed")} ${settings.rate}x`}
          onClick={() => onChange({ rate: settings.rate === 1 ? 0.75 : 1 })}
          className={`${pill} tabular-nums ${settings.rate === 1 ? off : on}`}
        >
          {settings.rate}x
        </button>
        <button type="button" onClick={onShuffle} className={`${pill} ${off}`}>
          {label("shuffle")}
        </button>
      </div>
    </div>
  );
}

function meaningOf(word, isArabic) {
  return (isArabic && word.meaning?.ar) || word.meaning?.en || "";
}

function Hanzi({ children }) {
  const size =
    [...children].length > 4
      ? "text-4xl sm:text-6xl"
      : "text-6xl sm:text-7xl lg:text-8xl";
  return (
    <span
      lang="zh-Hans"
      className={`hanzi-display block text-center leading-tight text-slate-950 ${size}`}
    >
      {children}
    </span>
  );
}

function CardFront({ word, mode, isArabic, label }) {
  return (
    <span className="flex flex-col items-center gap-6">
      {mode === "recognition" ? <Hanzi>{word.hanzi}</Hanzi> : null}
      {mode === "recall" ? (
        <span
          dir={isArabic ? "rtl" : "ltr"}
          className="block max-w-2xl text-balance text-center text-2xl font-black leading-snug text-slate-900 sm:text-3xl"
        >
          {meaningOf(word, isArabic)}
        </span>
      ) : null}
      {mode === "listening" ? (
        <svg
          aria-hidden="true"
          className="size-20 text-teal-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.5 8.5a5 5 0 010 7m2.9-9.9a9 9 0 010 12.8M11 5L6 9H3v6h3l5 4V5z"
          />
        </svg>
      ) : null}
      <span className="text-sm text-slate-500">
        {label(mode === "listening" ? "listenThenFlip" : "tapToFlip")}
      </span>
    </span>
  );
}

function CardBack({ word, isArabic, label }) {
  const example = word.example;
  const translation = (isArabic && example?.ar) || example?.en || "";
  return (
    <span className="flex w-full flex-col items-center gap-3">
      <Hanzi>{word.hanzi}</Hanzi>
      <span className="text-xl font-bold text-teal-800 sm:text-2xl" dir="ltr">
        {word.pinyin}
      </span>
      <span
        dir={isArabic ? "rtl" : "ltr"}
        className="block max-w-2xl text-balance text-center text-lg font-bold leading-snug text-slate-800"
      >
        {meaningOf(word, isArabic)}
        {word.partOfSpeech && word.partOfSpeech !== "word" ? (
          <span className="ms-2 text-sm font-medium text-slate-500">
            {word.partOfSpeech}
          </span>
        ) : null}
      </span>
      {example?.hanzi ? (
        <span
          className="mt-2 block w-full max-w-2xl rounded-xl bg-slate-50 p-4 text-start"
          dir="ltr"
        >
          {example.fromLesson ? (
            <span className="mb-1 block text-xs font-bold text-slate-500">
              {label("fromLesson")}
            </span>
          ) : null}
          <span
            lang="zh-Hans"
            className="hanzi-display block text-xl leading-relaxed text-slate-950 sm:text-2xl"
          >
            <Highlight text={example.hanzi} part={word.hanzi} />
          </span>
          <span className="mt-1 block text-sm leading-6 text-teal-800">
            {example.pinyin}
          </span>
          <span
            className="mt-1 block text-sm leading-6 text-slate-600"
            dir={isArabic && example.ar ? "rtl" : "ltr"}
          >
            {translation}
          </span>
        </span>
      ) : null}
    </span>
  );
}

function Highlight({ text, part }) {
  const at = text.indexOf(part);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent text-rose-700">{part}</mark>
      {text.slice(at + part.length)}
    </>
  );
}

function StepButton({ onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="grid size-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
    >
      {children}
    </button>
  );
}

function FavoriteButton({ active, onClick, label }) {
  const title = label(active ? "removeFavorite" : "addFavorite");
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className="grid size-9 place-items-center rounded-full transition hover:bg-slate-100"
    >
      <svg
        aria-hidden="true"
        className={`size-5 ${active ? "fill-rose-600 text-rose-600" : "fill-none text-slate-500"}`}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
    </button>
  );
}

function SessionEnd({ session, label, finishLinks, onMissed, onRestart }) {
  const missed = session.missed.length;
  const empty = session.total === 0;
  const primary =
    "inline-flex min-h-11 items-center rounded-full bg-teal-700 px-5 text-sm font-black text-white transition hover:bg-teal-800";
  const secondary =
    "inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:border-slate-400";
  let message = null;
  if (!empty) {
    message = missed
      ? label("doneText", { n: session.total, m: missed })
      : label("doneClean", { n: session.total });
  }
  return (
    <div
      className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-[2rem] border-2 border-slate-200 bg-white px-5 py-10 text-center"
      aria-live="polite"
    >
      <div className="flex items-end">
        {(empty ? [1] : [2, 1, 3]).map((level) => (
          <Mascot
            key={level}
            level={level}
            mood={empty ? "think" : "cheer"}
            className={`${level === 1 ? "size-28" : "size-20"} ${empty ? "" : "animate-hop"}`}
          />
        ))}
      </div>
      <h2 className="text-2xl font-black text-slate-950">
        {label(empty ? "emptyTitle" : "doneTitle")}
      </h2>
      {message ? <p className="max-w-md text-slate-600">{message}</p> : null}
      <div className="flex flex-wrap justify-center gap-2">
        {missed ? (
          <button type="button" onClick={onMissed} className={primary}>
            {label("studyMissed", { n: missed })}
          </button>
        ) : null}
        {empty
          ? null
          : finishLinks.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                className={index === 0 && !missed ? primary : secondary}
              >
                {link.label}
              </Link>
            ))}
        <button type="button" onClick={onRestart} className={secondary}>
          {label(empty ? "emptyAll" : "studyAgain")}
        </button>
      </div>
    </div>
  );
}
