import { createAdminSession } from "@/lib/auth/admin-session";
import { authenticateAdmin } from "@/lib/auth/admins";

import {
  allowAttempt,
  getClientIp,
  TOO_MANY_ATTEMPTS,
} from "@/lib/auth/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const form = await request.formData();
    if (
      !(await allowAttempt([
        ["adminIp", getClientIp(request)],
        ["adminAccount", form.get("email")],
      ]))
    ) {
      const url = new URL("/adminbase/login", request.url);
      url.searchParams.set("error", TOO_MANY_ATTEMPTS);
      return Response.redirect(url, 303);
    }
    const admin = await authenticateAdmin({
      email: form.get("email"),
      password: form.get("password"),
    });
    await createAdminSession(admin.id);
    return Response.redirect(new URL("/adminbase", request.url), 303);
  } catch {
    return Response.redirect(
      new URL("/adminbase/login?error=Invalid%20admin%20login.", request.url),
      303,
    );
  }
}
