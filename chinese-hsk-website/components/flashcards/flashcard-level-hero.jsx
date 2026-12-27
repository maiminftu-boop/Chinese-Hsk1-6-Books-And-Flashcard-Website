"use client";

import { useLanguage } from "@/components/language/language-provider";
import { LevelHero } from "@/components/ui/level-hero";

export default function FlashcardLevelHero({ level, wordCount }) {
  const { lang } = useLanguage();
  const copyByLang = {
    ar: {
      body: `تدرّب على ${wordCount} كلمة بالصينية، والبينيين، والمعنى، والأمثلة، وأزرار مراجعة واضحة.`,
      title: `بطاقات HSK ${level}`,
    },
    vi: {
      body: `Luyện ${wordCount} từ với chữ Hán, pinyin, nghĩa, ví dụ và nút chấm đơn giản.`,
      title: `Thẻ từ HSK ${level}`,
    },
    en: {
      body: `Practice ${wordCount} words with Mandarin, pinyin, meaning, examples, and simple review controls.`,
      title: `HSK ${level} flashcards`,
    },
    zh: {
      body: `练习 ${wordCount} 个词：汉字、拼音、意思、例句和简单复习按钮。`,
      title: `HSK ${level} 闪卡`,
    },
  };
  const copy = copyByLang[lang] || copyByLang.en;

  return <LevelHero level={level} title={copy.title} text={copy.body} />;
}
