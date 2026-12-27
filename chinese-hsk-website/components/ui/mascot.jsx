// The dim sum family: one snack for each HSK level.
const INK = "#45233d";
const BLUSH = "#ff9fb2";

export const snacks = {
  1: { hanzi: "包子", pinyin: "bāozi", tint: "#ffe3ea" },
  2: { hanzi: "饺子", pinyin: "jiǎozi", tint: "#fff0c4" },
  3: { hanzi: "汤圆", pinyin: "tāngyuán", tint: "#e8dffc" },
  4: { hanzi: "粽子", pinyin: "zòngzi", tint: "#d9f2dd" },
  5: { hanzi: "月饼", pinyin: "yuèbing", tint: "#ffe2c4" },
  6: { hanzi: "糖葫芦", pinyin: "tánghúlu", tint: "#ffd9d6" },
};

// The Boya books. Kept apart from the snacks because it is not an HSK level.
export const tea = { hanzi: "绿茶", pinyin: "lǜchá", tint: "#d9f2dd" };

const line = {
  stroke: INK,
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function Bao() {
  return (
    <>
      <path
        {...line}
        fill="#fffdfa"
        d="M60 20c5 0 8 4 12 8 20 6 36 24 36 46 0 20-18 28-48 28S12 94 12 74c0-22 16-40 36-46 4-4 7-8 12-8Z"
      />
      <path
        {...line}
        strokeWidth={3}
        fill="none"
        d="M60 30v14M47 32c-2 5-6 9-11 12M73 32c2 5 6 9 11 12"
      />
    </>
  );
}

function Jiaozi() {
  return (
    <>
      <path
        {...line}
        fill="#fff3cd"
        d="M8 84c0-10 5-18 12-22 0-9 8-16 17-15 4-9 15-13 23-8 8-5 19-1 23 8 9-1 17 6 17 15 7 4 12 12 12 22 0 12-24 18-52 18S8 96 8 84Z"
      />
      <path
        {...line}
        strokeWidth={3}
        fill="none"
        d="M37 48l5 9M60 40v11M83 48l-5 9M21 63l8 5M99 63l-8 5"
      />
    </>
  );
}

function Tangyuan() {
  return (
    <>
      <circle {...line} cx="25" cy="58" r="15" fill="#ffc2cf" />
      <circle {...line} cx="95" cy="58" r="15" fill="#cdebb9" />
      <circle {...line} cx="60" cy="51" r="32" fill="#fffdfa" />
      <path
        {...line}
        fill="#8d74d8"
        d="M8 76h104c0 18-16 32-38 32H46C24 108 8 94 8 76Z"
      />
      <path d="M22 88c4 6 10 10 17 12" {...line} stroke="#c9baf5" fill="none" />
    </>
  );
}

function Zongzi() {
  return (
    <>
      <path
        {...line}
        fill="#7cc58a"
        d="M50 22c5-8 15-8 20 0l38 66c5 9 0 18-10 18H22c-10 0-15-9-10-18Z"
      />
      <path
        {...line}
        strokeWidth={3}
        stroke="#4b9a5e"
        fill="none"
        d="M60 20 36 104M60 20l24 84"
      />
      <path {...line} stroke="#f6c550" fill="none" d="M41 40c12 6 26 6 38 0" />
      <path
        {...line}
        strokeWidth={3}
        stroke="#f6c550"
        fill="none"
        d="M79 40c8-7 13-3 9 2-2 3-6 2-9-2Zm0 0c7 0 11 4 12 10"
      />
    </>
  );
}

function Yuebing() {
  const petals = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    return [60 + Math.cos(angle) * 40, 62 + Math.sin(angle) * 40].map(
      (value) => Math.round(value * 10) / 10,
    );
  });
  return (
    <>
      {petals.map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          {...line}
          cx={x}
          cy={y}
          r="11"
          fill="#eda24a"
        />
      ))}
      <circle cx="60" cy="62" r="42" fill="#eda24a" />
      <circle
        cx="60"
        cy="62"
        r="36"
        fill="#ffc873"
        stroke="#c97a28"
        strokeWidth={3}
      />
    </>
  );
}

function Tanghulu() {
  return (
    <>
      <path d="M60 6v110" {...line} strokeWidth={6} stroke="#c98f55" />
      <circle {...line} cx="60" cy="26" r="16" fill="#ef4f5f" />
      <circle {...line} cx="60" cy="98" r="14" fill="#ef4f5f" />
      <circle {...line} cx="60" cy="62" r="30" fill="#ff6b77" />
      <path
        d="M41 48c3-5 7-8 12-9M50 20c2-2 4-3 7-3"
        {...line}
        stroke="#ffd0d4"
        fill="none"
      />
    </>
  );
}

// Tea is served with the snacks: the Boya series.
function Tea() {
  return (
    <>
      <path
        {...line}
        strokeWidth={3.5}
        stroke="#4b9a5e"
        fill="none"
        d="M46 30c-6-6 4-9-1-16M66 28c-6-6 4-10-1-18"
      />
      <path {...line} fill="none" d="M94 54c20-4 20 28-6 28" />
      <ellipse {...line} cx="57" cy="106" rx="42" ry="7" fill="#ffc2cf" />
      <path
        {...line}
        fill="#fffdfa"
        d="M16 44h82c0 36-14 60-41 60S16 80 16 44Z"
      />
      <ellipse {...line} cx="57" cy="44" rx="41" ry="8" fill="#a9d98f" />
    </>
  );
}

// French and Japanese each have their own snack.
function Croissant() {
  return (
    <>
      <path
        {...line}
        fill="#f2b45c"
        d="M8 88c0-40 24-64 52-64s52 24 52 64c0 12-14 14-20 3-6-10-17-14-32-14s-26 4-32 14c-6 11-20 9-20-3Z"
      />
      <path
        {...line}
        strokeWidth={3}
        stroke="#c97a28"
        fill="none"
        d="M44 28c-4 5-6 9-7 14M76 28c4 5 6 9 7 14M22 50c1 12 5 22 11 30M98 50c-1 12-5 22-11 30"
      />
    </>
  );
}

function Onigiri() {
  return (
    <>
      <path
        {...line}
        fill="#fffdfa"
        d="M46 24c7-11 21-11 28 0l34 58c7 13 0 26-14 26H26c-14 0-21-13-14-26Z"
      />
      <path {...line} fill="#3f6b52" d="M40 86h40v22H40Z" />
    </>
  );
}

const shapes = {
  croissant: Croissant,
  onigiri: Onigiri,
  tea: Tea,
  boya: Tea,
  1: Bao,
  2: Jiaozi,
  3: Tangyuan,
  4: Zongzi,
  5: Yuebing,
  6: Tanghulu,
};
// Where the middle of the face sits on each snack.
const faceY = {
  croissant: 56,
  onigiri: 66,
  tea: 72,
  boya: 72,
  1: 72,
  2: 78,
  3: 54,
  4: 74,
  5: 62,
  6: 63,
};

function Face({ mood, y }) {
  const thin = { ...line, strokeWidth: 3.5, fill: "none" };
  const closed = mood === "cheer" || mood === "sleep";
  const curve = mood === "cheer" ? -7 : 5;
  const lookUp = mood === "think" ? -2 : 0;
  return (
    <g>
      <ellipse cx="38" cy={y + 7} rx="6" ry="4" fill={BLUSH} />
      <ellipse cx="82" cy={y + 7} rx="6" ry="4" fill={BLUSH} />
      {[47, 73].map((x) =>
        closed ? (
          <path key={x} {...thin} d={`M${x - 5} ${y - 1}q5 ${curve} 10 0`} />
        ) : (
          <g key={x}>
            <ellipse cx={x} cy={y - 2} rx="4.5" ry="5.5" fill={INK} />
            <circle cx={x + 1.5} cy={y - 4 + lookUp} r="1.8" fill="#fff" />
          </g>
        ),
      )}
      {mood === "cheer" ? (
        <path d={`M53 ${y + 5}h14c0 11-14 11-14 0Z`} fill={INK} />
      ) : null}
      {mood === "happy" ? <path {...thin} d={`M54 ${y + 5}q6 6 12 0`} /> : null}
      {mood === "think" ? <circle cx="60" cy={y + 8} r="3" fill={INK} /> : null}
      {mood === "sleep" ? <path {...thin} d={`M57 ${y + 8}q3 2 6 0`} /> : null}
    </g>
  );
}

export function Mascot({ level = 1, mood = "happy", className = "size-16" }) {
  const id = shapes[level] ? level : 1;
  const Shape = shapes[id];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={`shrink-0 ${className}`}
    >
      <Shape />
      <Face mood={mood} y={faceY[id]} />
      {mood === "sleep" ? (
        <path
          {...line}
          strokeWidth={3}
          stroke="#8d74d8"
          fill="none"
          d="M92 22h12L92 36h12M108 6h7l-7 8h7"
        />
      ) : null}
    </svg>
  );
}

// People who appear in the texts keep the same snack in every lesson.
const cast = {
  安娜: 1,
  赵阳: 5,
  马克: 2,
  许安: 4,
  林然: 6,
  何静: 3,
  高明: 5,
  方华: 1,
  许宁: 2,
  乐乐: 6,
  小天: 3,
};

export function speakerSnack(role = "") {
  const name = role.replace(/\s*[(（].*$/, "").trim();
  if (cast[name]) return cast[name];
  let sum = 0;
  for (const char of name) sum += char.codePointAt(0);
  return (sum % 6) + 1;
}
