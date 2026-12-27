import { Mascot, snacks, tea } from "@/components/ui/mascot";

// Heading block shared by every page that belongs to one HSK level.
export function LevelHero({ level, title, text, children, aside }) {
  const snack = level === "tea" ? tea : snacks[level] || snacks[1];
  return (
    <section
      className="flex flex-col gap-6 rounded-[2rem] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10"
      style={{ backgroundColor: snack.tint }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-5 sm:gap-8">
        <div className="min-w-0 flex-1">
          <h1 className="text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
            {title}
          </h1>
          {text ? (
            <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              {text}
            </p>
          ) : null}
          {children}
        </div>
        <div className="shrink-0 self-start text-center sm:self-center">
          <Mascot level={level} className="size-20 sm:size-36" />
          <p className="mt-1 text-slate-700">
            <span lang="zh-Hans" className="hanzi-display block sm:text-xl">
              {snack.hanzi}
            </span>
            <span className="block text-xs font-semibold sm:text-sm">
              {snack.pinyin}
            </span>
          </p>
        </div>
      </div>
      {aside}
    </section>
  );
}

// Heading block for pages that cover all levels.
export function PageHero({
  title,
  text,
  mascot = 1,
  mood = "happy",
  children,
}) {
  return (
    <section className="flex items-center gap-5 rounded-[2rem] border-2 border-slate-200 bg-white p-6 sm:gap-8 sm:p-8 lg:p-10">
      <div className="min-w-0 flex-1">
        <h1 className="text-balance text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
          {title}
        </h1>
        {text ? (
          <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
            {text}
          </p>
        ) : null}
        {children}
      </div>
      <Mascot
        level={mascot}
        mood={mood}
        className="size-20 self-start sm:size-40 sm:self-center"
      />
    </section>
  );
}

// A colored card that opens one HSK level.
export function LevelTile({ level, count, children }) {
  return (
    <span
      className="flex h-full items-center gap-4 rounded-[1.75rem] p-5"
      style={{ backgroundColor: (snacks[level] || snacks[1]).tint }}
    >
      <Mascot level={level} className="hop-on-hover size-20 sm:size-24" />
      <span className="min-w-0">
        <span className="block text-2xl font-black leading-tight text-slate-950">
          HSK {level}
        </span>
        <span className="block font-semibold text-slate-700">{count}</span>
        <span className="mt-3 inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-black text-teal-800">
          {children}
        </span>
      </span>
    </span>
  );
}
