import { notFound } from "next/navigation";
import LevelSection from "@/components/study/level-section";
import { getStudyLanguage } from "@/lib/data/study-languages";

const french = getStudyLanguage("fr");

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(french.sections).flatMap((section) => [
    { section, level: [] },
    ...(french.unleveled.includes(section)
      ? []
      : french.levels.map((level) => ({
          section,
          level: [level.toLowerCase()],
        }))),
  ]);
}

export default async function FrenchSectionPage({ params }) {
  const { section, level } = await params;
  if (!french.sections[section]) notFound();
  const chosen = french.unleveled.includes(section)
    ? null
    : level?.[0]?.toUpperCase() || french.levels[0];
  return <LevelSection languageId="fr" section={section} level={chosen} />;
}
