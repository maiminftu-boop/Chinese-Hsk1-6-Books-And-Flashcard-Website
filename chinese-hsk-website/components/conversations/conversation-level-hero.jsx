"use client";

import { useLanguage } from "@/components/language/language-provider";
import { LevelHero } from "@/components/ui/level-hero";

export default function ConversationLevelHero({ level, conversationCount }) {
  const { lang } = useLanguage();
  const copyByLang = {
    ar: {
      title: `محادثات HSK ${level}`,
      body: `اختر من بين ${conversationCount} درساً، واقرأ المحادثات مع خيارات إظهار النطق الصوتي والترجمة ودعم الاستماع.`,
    },
    vi: {
      title: `Hội thoại HSK ${level}`,
      body: `Chọn trong ${conversationCount} bài, đọc hội thoại với pinyin, bản dịch và phần nghe tùy chọn.`,
    },
    en: {
      title: `HSK ${level} conversations`,
      body: `Choose from ${conversationCount} lessons and read each conversation with optional pinyin, translation, and listening support.`,
    },
    zh: {
      title: `HSK ${level} 对话课程`,
      body: `从 ${conversationCount} 课中选择课程，可切换拼音、翻译并收听对话。`,
    },
  };
  const copy = copyByLang[lang] || copyByLang.en;

  return <LevelHero level={level} title={copy.title} text={copy.body} />;
}
