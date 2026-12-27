const VOICES = {
  zh: { lang: "zh-CN", slow: 0.75, normal: 0.88 },
  fr: { lang: "fr-FR", slow: 0.7, normal: 0.92 },
};

export const speakChinese = (text, options) => speak(text, "zh", options);

// Reads text aloud with the browser's own voice.
export function speak(text, language, { rate = 1, onStart, onEnd } = {}) {
  if (!text || typeof window === "undefined" || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  try {
    const { lang, slow, normal } = VOICES[language];
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate <= 0.8 ? slow : normal;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((item) => item.lang.replace("_", "-") === lang) ||
      voices.find((item) => item.lang.toLowerCase().startsWith(language));
    if (voice) utterance.voice = voice;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    onStart?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}
