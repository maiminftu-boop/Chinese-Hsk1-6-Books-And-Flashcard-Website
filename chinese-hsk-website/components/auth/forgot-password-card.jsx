"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FormError,
  inputClass,
  PasswordCard,
  submitClass,
} from "@/components/auth/password-card-parts";
import { useLanguage } from "@/components/language/language-provider";

const ERRORS = {
  email: "enterValidEmail",
  limit: "tooManyAttempts",
  unavailable: "resetUnavailable",
};

export default function ForgotPasswordCard() {
  const { lang, tr } = useLanguage();
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang }),
      });
      if (res.ok) {
        setStatus("sent");
        return;
      }
      const { code } = await res.json();
      setError(ERRORS[code] || "resetUnavailable");
    } catch {
      setError("resetUnavailable");
    }
    setStatus("idle");
  }

  return (
    <PasswordCard
      title={tr("forgotPasswordTitle")}
      subtitle={tr("forgotPasswordSubtitle")}
    >
      <FormError>{error ? tr(error) : null}</FormError>
      {status === "sent" ? (
        <output className="block rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm font-bold leading-relaxed text-teal-900">
          {tr("resetLinkSent")}
        </output>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-1.5">
            <label
              htmlFor="forgot-email"
              className="text-xs font-black text-slate-700"
            >
              {tr("email")}
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={status === "sending"}
              placeholder={tr("emailPlaceholder")}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={status === "sending"}
            className={submitClass}
          >
            {tr("sendResetLink")}
          </button>
        </form>
      )}
      <p className="mt-7 border-t border-slate-100 pt-5 text-center text-sm">
        <Link
          href="/login"
          className="font-black text-teal-700 underline underline-offset-4 hover:text-teal-800"
        >
          {tr("backToLogin")}
        </Link>
      </p>
    </PasswordCard>
  );
}
