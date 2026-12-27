export const inputClass =
  "rounded-2xl border border-slate-300 px-4 py-3 text-base sm:text-sm text-slate-950 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:opacity-60";

export const submitClass =
  "mt-2 w-full rounded-full bg-teal-700 py-3.5 text-sm font-black text-white hover:bg-teal-800 disabled:opacity-60 transition shadow-xs";

export function PasswordCard({ title, subtitle, children }) {
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 mb-6 text-sm font-semibold leading-relaxed text-slate-600">
        {subtitle}
      </p>
      {children}
    </div>
  );
}

export function FormError({ children }) {
  return children ? (
    <div
      role="alert"
      className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-bold leading-normal text-rose-800"
    >
      {children}
    </div>
  ) : null;
}
