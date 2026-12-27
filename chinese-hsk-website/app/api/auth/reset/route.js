import { INVALID_RESET_LINK, resetPassword } from "@/lib/auth/password-reset";
import { allowAttempt, getClientIp } from "@/lib/auth/rate-limit";
import { clearSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!(await allowAttempt([["resetIp", getClientIp(request)]]))) {
    return Response.json({ code: "limit" }, { status: 429 });
  }
  try {
    const body = await request.json();
    await resetPassword({ token: body?.token, password: body?.password });
    await clearSession();
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === INVALID_RESET_LINK) {
      return Response.json({ code: "link" }, { status: 400 });
    }
    if (message.startsWith("Password ")) {
      return Response.json({ code: "password" }, { status: 400 });
    }
    console.error("[AUTH_RESET_ERROR]", message);
    return Response.json({ code: "unavailable" }, { status: 503 });
  }
}
