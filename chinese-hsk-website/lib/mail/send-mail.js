import nodemailer from "nodemailer";

export function isMailReady() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

// Works with a Gmail app password by default, or any other SMTP service.
export async function sendMail({ to, subject, text, html }) {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    // Never send the login or the email over an unencrypted connection.
    requireTLS: port !== 465 && host !== "127.0.0.1",
    auth: {
      user: process.env.SMTP_USER,
      // Google shows app passwords in groups of four with spaces.
      pass: process.env.SMTP_PASS.replace(/\s/g, ""),
    },
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });
  await transport.sendMail({
    from: {
      name: "Mandarin Flow",
      address: process.env.MAIL_FROM || process.env.SMTP_USER,
    },
    to,
    subject,
    text,
    html,
  });
}
