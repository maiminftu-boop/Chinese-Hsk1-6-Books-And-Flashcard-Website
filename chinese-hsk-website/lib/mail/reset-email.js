// The address comes from settings, never from the request: a forged Host header
// must not be able to put another site in the email.
export function getSiteUrl(env = process.env) {
  if (env.SITE_URL) return new URL(env.SITE_URL).origin;
  const host =
    env.VERCEL_ENV === "production"
      ? env.VERCEL_PROJECT_PRODUCTION_URL
      : env.VERCEL_BRANCH_URL || env.VERCEL_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}

const TEXT = {
  vi: {
    subject: "Đặt lại mật khẩu Mandarin Flow",
    intro: "Có người vừa yêu cầu đặt lại mật khẩu cho tài khoản của bạn.",
    button: "Đặt mật khẩu mới",
    note: "Link dùng được một lần, trong 30 phút. Nếu không phải bạn yêu cầu, bạn cứ bỏ qua email này, mật khẩu vẫn giữ nguyên.",
  },
  en: {
    subject: "Reset your Mandarin Flow password",
    intro: "Someone asked to reset the password for your account.",
    button: "Set a new password",
    note: "The link works once, for 30 minutes. If this was not you, ignore this email and your password stays the same.",
  },
};

// The code sits after "#", so browsers do not send it to servers or logs.
export function buildResetEmail(token, lang, siteUrl = getSiteUrl()) {
  const { subject, intro, button, note } = TEXT[lang === "vi" ? "vi" : "en"];
  const link = `${siteUrl}/reset-password#${token}`;
  return {
    subject,
    text: `${intro}\n\n${button}:\n${link}\n\n${note}\n`,
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0f172a;max-width:480px">
<p>${intro}</p>
<p><a href="${link}" style="display:inline-block;background:#0f766e;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${button}</a></p>
<p style="color:#475569;font-size:14px">${note}</p>
</div>`,
  };
}
