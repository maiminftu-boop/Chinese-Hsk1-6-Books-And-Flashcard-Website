const VOICES = {
  zh: { lang: "zh-CN", slow: 0.75, normal: 0.88 },
  fr: { lang: "fr-FR", slow: 0.7, normal: 0.92 },
};
// A voice that has not started after this long is not going to.
const START_LIMIT = 4000;

// Chrome stops reading when nothing refers to the utterance any more.
let current = null;

// Browsers load their voice list on first request, so ask before it is needed.
if (typeof window !== "undefined") window.speechSynthesis?.getVoices();

export const speakChinese = (text, options) => speak(text, "zh", options);

function findVoice(language) {
  const { lang } = VOICES[language];
  const voices = window.speechSynthesis.getVoices();
  const code = (voice) => voice.lang.replace("_", "-").toLowerCase();
  return {
    // Some phones list no voices at all and can still read aloud.
    isKnown: voices.length > 0,
    voice:
      voices.find((item) => code(item) === lang.toLowerCase()) ||
      voices.find((item) => code(item).startsWith(language)),
  };
}

// Reads text aloud with the browser's own voice. `onFail` runs when the device
// has no voice for the language or stays silent.
export function speak(
  text,
  language,
  { rate = 1, onStart, onEnd, onFail } = {},
) {
  const synth = typeof window === "undefined" ? null : window.speechSynthesis;
  if (!text || !synth) {
    onEnd?.();
    if (text) onFail?.();
    return;
  }
  const { voice, isKnown } = findVoice(language);
  if (!voice && isKnown) {
    onEnd?.();
    onFail?.();
    return;
  }

  const { lang, slow, normal } = VOICES[language];
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang || lang;
  utterance.rate = rate <= 0.8 ? slow : normal;
  if (voice) utterance.voice = voice;

  let finished = false;
  const finish = (failed) => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    if (current === utterance) current = null;
    onEnd?.();
    if (failed) onFail?.();
  };
  const timer = window.setTimeout(() => {
    // Another button may have been pressed in the meantime.
    const isLatest = current === utterance;
    if (isLatest) synth.cancel();
    finish(isLatest);
  }, START_LIMIT);
  utterance.onstart = () => window.clearTimeout(timer);
  utterance.onend = () => finish(false);
  utterance.onerror = (event) =>
    finish(!["canceled", "interrupted"].includes(event.error));

  const wasBusy = synth.speaking || synth.pending;
  current = utterance;
  onStart?.();
  const start = () => {
    if (current !== utterance) {
      finish(false);
      return;
    }
    synth.resume();
    synth.speak(utterance);
  };
  if (wasBusy) {
    // Chrome drops a sentence that is queued right after cancel().
    synth.cancel();
    window.setTimeout(start, 80);
  } else {
    // iPhones only allow sound directly inside the tap.
    start();
  }
}
