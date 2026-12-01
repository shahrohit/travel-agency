import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  } else {
    // No SMTP configured: print emails to the server console instead of sending.
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

export async function sendMail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const info = await getTransporter().sendMail({
    from: process.env.MAIL_FROM || "Travel Agency <no-reply@example.com>",
    ...opts,
  });
  if (!process.env.SMTP_HOST) {
    console.log(`\n📧 [dev mail — SMTP_HOST not set] To: ${opts.to}\nSubject: ${opts.subject}\n${opts.text}\n`);
  }
  return info;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Builds a simple, email-client-safe HTML table of key/value rows. */
export function renderEmail(title: string, intro: string, rows: [string, string | number | null | undefined][], footer?: string) {
  const filled = rows.filter(([, v]) => v !== null && v !== undefined && v !== "");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2ec;font-family:Arial,Helvetica,sans-serif;color:#0f1b1f">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden">
<tr><td style="background:#0e6e66;color:#fff;padding:24px 28px;font-size:20px;font-weight:bold">${esc(title)}</td></tr>
<tr><td style="padding:24px 28px;font-size:15px;line-height:1.6">${esc(intro)}</td></tr>
<tr><td style="padding:0 28px 24px"><table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">
${filled
  .map(
    ([k, v]) =>
      `<tr><td style="padding:10px 12px;border:1px solid #e5e1d8;background:#faf9f6;font-weight:bold;width:34%;vertical-align:top">${esc(k)}</td><td style="padding:10px 12px;border:1px solid #e5e1d8;white-space:pre-wrap">${esc(String(v))}</td></tr>`,
  )
  .join("")}
</table></td></tr>
${footer ? `<tr><td style="padding:0 28px 28px;font-size:13px;color:#5b6770">${esc(footer)}</td></tr>` : ""}
</table></td></tr></table></body></html>`;
  const text = `${title}\n\n${intro}\n\n${filled.map(([k, v]) => `${k}: ${v}`).join("\n")}${footer ? `\n\n${footer}` : ""}`;
  return { html, text };
}
