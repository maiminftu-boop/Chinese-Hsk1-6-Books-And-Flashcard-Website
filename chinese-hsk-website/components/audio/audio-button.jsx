"use client";

import { useState } from "react";
import { useLanguage } from "@/components/language/language-provider";
import { speak } from "@/lib/audio/speak";

// One recording at a time, on the whole page.
let stopPlaying = null;

const NO_VOICE = {
  zh: [
    "This device has no Chinese voice.",
    "Máy này chưa có giọng đọc tiếng Trung.",
  ],
  fr: [
    "This device has no French voice.",
    "Máy này chưa có giọng đọc tiếng Pháp.",
  ],
};

export default function AudioButton({
  src,
  text,
  label = "Play audio",
  playbackRate = 1.0,
  caption,
  language = "zh",
}) {
  const { tr, lang } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const speakText = (content) => {
    setFailed(false);
    speak(content, language, {
      rate: playbackRate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onFail: () => setFailed(true),
    });
  };

  const play = (event) => {
    event?.stopPropagation?.();
    stopPlaying?.();
    if (src) {
      window.speechSynthesis?.cancel();
      const audio = new Audio(src);
      audio.playbackRate = playbackRate;
      let done = false;
      const finish = () => {
        if (done) return false;
        done = true;
        setIsPlaying(false);
        return true;
      };
      stopPlaying = () => {
        if (finish()) audio.pause();
      };
      // A missing file reports the error twice, but is spoken only once.
      const useVoice = () => {
        if (finish() && text) speakText(text);
      };
      setFailed(false);
      setIsPlaying(true);
      audio.onended = finish;
      audio.onerror = useVoice;
      audio.play().catch(useVoice);
      return;
    }
    if (text) {
      speakText(text);
    }
  };

  const hasAudio = Boolean(src || text);
  const audioLabel = label === "Play audio" ? tr("playAudio") : label;

  const button = (
    <button
      type="button"
      onClick={play}
      disabled={!hasAudio}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-black shadow-sm transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 ${
        isPlaying
          ? "border-teal-500 bg-teal-50 text-teal-800 ring-2 ring-teal-400/40"
          : "border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:text-teal-700"
      }`}
      title={hasAudio ? audioLabel : tr("audioMissing")}
      aria-label={audioLabel}
    >
      <svg
        className={`h-3.5 w-3.5 ${isPlaying ? "animate-pulse text-teal-600" : "text-slate-500"}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
        />
      </svg>
      <span>{hasAudio ? caption || tr("listen") : tr("audioComingSoon")}</span>
    </button>
  );
  if (!failed) return button;
  return (
    <span className="inline-flex max-w-48 flex-col items-end gap-1">
      {button}
      <span
        role="alert"
        className="text-end text-xs font-semibold text-red-800"
      >
        {NO_VOICE[language][lang === "vi" ? 1 : 0]}
      </span>
    </span>
  );
}
