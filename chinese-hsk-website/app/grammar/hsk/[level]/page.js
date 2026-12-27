import Link from "next/link";
import { Card, Pill, SectionHeading } from "@/components/ui/card";
import { LevelHero } from "@/components/ui/level-hero";
import {
  getManagedGrammarItemsForLevel,
  getManagedGrammarUnitsForLevel,
} from "@/lib/admin/course-grammar";
import { HSK_LEVELS } from "@/lib/data/schema";

export const revalidate = 300;

export function generateStaticParams() {
  return HSK_LEVELS.map((level) => ({ level: String(level) }));
}

export default async function GrammarLevelPage({ params }) {
  const { level } = await params;
  const items = await getManagedGrammarItemsForLevel(level);
  const units = await getManagedGrammarUnitsForLevel(level);
  if (!items.length) return <Card>Grammar level not found.</Card>;
  return (
    <div className="space-y-10 pb-8">
      <LevelHero
        level={Number(level)}
        title={`HSK ${level} grammar`}
        text={`${items.length} grammar points in short units, a few patterns at a time.`}
      />

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Units"
          title={`HSK ${level} grammar map`}
          text="Open a unit to study examples, pinyin, and explanations together."
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {units.map((unit) => (
            <Card key={unit.id} className="relative overflow-hidden">
              <Pill tone="blue">Unit {unit.id}</Pill>
              <h2 className="mt-5 text-3xl font-black text-slate-950">
                {unit.title || `Patterns ${unit.start}-${unit.end}`}
              </h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                {unit.description ||
                  `${unit.itemCount} short grammar cards for focused practice.`}
              </p>
              <Link
                href={`/grammar/hsk/${level}/unit/${unit.id}`}
                className="mt-8 inline-flex rounded-full bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
              >
                Open unit
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
