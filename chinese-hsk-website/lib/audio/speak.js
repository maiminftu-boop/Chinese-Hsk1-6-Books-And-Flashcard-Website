// Reads Chinese text aloud with the browser's own voice.
export function speakChinese(text, { rate = 1, onStart, onEnd } = {}) {
  if (!text || typeof window === "undefined" || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    utterance.rate = rate <= 0.8 ? 0.75 : 0.88;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((item) => /^zh[-_]CN/i.test(item.lang)) ||
      voices.find((item) => /^zh/i.test(item.lang));
    if (voice) utterance.voice = voice;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    onStart?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}
