import { after } from "next/server";
import {
  clearExpiredResets,
  createPasswordReset,
} from "@/lib/auth/password-reset";
import {
  allowAttempt,
  getClientIp,
  TOO_MANY_ATTEMPTS,
} from "@/lib/auth/rate-limit";
import { buildResetEmail } from "@/lib/mail/reset-email";
import { isMailReady, sendMail } from "@/lib/mail/send-mail";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "")
    .trim()
    .toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ code: "email" }, { status: 400 });
  }
  if (!(await allowAttempt([["forgotIp", getClientIp(request)]]))) {
    return Response.json(
      { code: "limit", error: TOO_MANY_ATTEMPTS },
      { status: 429 },
    );
  }
  try {
    if (!isMailReady()) throw new Error("SMTP_USER or SMTP_PASS is not set.");
    await clearExpiredResets();
  } catch (error) {
    console.error("[AUTH_FORGOT_ERROR]", error.message);
    return Response.json({ code: "unavailable" }, { status: 503 });
  }

  // The account is looked up after the answer is sent, so neither the answer
  // nor its speed shows whether the email has an account.
  after(async () => {
    try {
      if (!(await allowAttempt([["forgotAccount", email]]))) return;
      const reset = await createPasswordReset(email);
      if (!reset) return;
      await sendMail({
        to: reset.email,
        ...buildResetEmail(reset.token, body.lang),
      });
    } catch (error) {
      console.error("[AUTH_FORGOT_SEND_ERROR]", error.message);
    }
  });
  return Response.json({ ok: true });
}
