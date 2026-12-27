"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  FormError,
  inputClass,
  PasswordCard,
  submitClass,
} from "@/components/auth/password-card-parts";
import { useLanguage } from "@/components/language/language-provider";

const ERRORS = {
  link: "resetLinkInvalid",
  limit: "tooManyAttempts",
  password: "passwordTooShort",
};
const linkClass =
  "font-black text-teal-700 underline underline-offset-4 hover:text-teal-800";

export default function ResetPasswordCard() {
  const { tr } = useLanguage();
  const { refreshUser } = useAuth();
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const read = () => setToken(window.location.hash.slice(1));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    if (password.length < 8) return setError("passwordTooShort");
    if (password !== form.get("confirmPassword")) {
      return setError("passwordsDoNotMatch");
    }
    setStatus("saving");
    setError("");
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      if (res.ok) {
        // Takes the used code out of the address and the browser history.
        window.history.replaceState(null, "", window.location.pathname);
        setStatus("done");
        await refreshUser();
        return;
      }
      const { code } = await res.json();
      setError(ERRORS[code] || "passwordChangeFailed");
    } catch {
      setError("passwordChangeFailed");
    }
    setStatus("idle");
  }

  const isBroken = token === "" || error === "resetLinkInvalid";
  return (
    <PasswordCard
      title={tr("resetPasswordTitle")}
      subtitle={tr("resetPasswordSubtitle")}
    >
      {status === "done" ? (
        <output className="block rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm font-bold leading-relaxed text-teal-900">
          <span className="block">{tr("resetPasswordDone")}</span>
          <Link href="/login" className={linkClass}>
            {tr("logIn")}
          </Link>
        </output>
      ) : isBroken ? (
        <>
          <FormError>{tr("resetLinkInvalid")}</FormError>
          <Link href="/forgot-password" className={linkClass}>
            {tr("requestNewLink")}
          </Link>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormError>{error ? tr(error) : null}</FormError>
          {[
            ["password", "newPassword", "passwordPlaceholder"],
            [
              "confirmPassword",
              "confirmPassword",
              "confirmPasswordPlaceholder",
            ],
          ].map(([name, label, placeholder]) => (
            <div key={name} className="grid gap-1.5">
              <label
                htmlFor={`reset-${name}`}
                className="text-xs font-black text-slate-700"
              >
                {tr(label)}
              </label>
              <input
                id={`reset-${name}`}
                name={name}
                type="password"
                required
                minLength={8}
                maxLength={200}
                autoComplete="new-password"
                disabled={status === "saving"}
                placeholder={tr(placeholder)}
                className={inputClass}
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={!token || status === "saving"}
            className={submitClass}
          >
            {tr("saveNewPassword")}
          </button>
        </form>
      )}
    </PasswordCard>
  );
}
