/**
 * Shared email helper for the VidyaSetu Azure Functions API.
 * Reads SMTP settings from the Static Web App's Application Settings
 * (Configuration blade in the Azure portal), e.g. SMTP_USER, SMTP_PASS, MAIL_TO.
 */
const nodemailer = require('nodemailer');

const LABELS = {
  fname: 'First name', lname: 'Last name', email: 'Email', phone: 'Phone / WhatsApp',
  role: 'Preferred role', skills: 'Key skills', avail: 'Availability', mode: 'Preferred mode',
  msg: 'Message', name: 'Name', subject: 'Subject', message: 'Message',
};

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function makeTransport() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendSubmission({ subject, intro, fields, replyTo }) {
  const entries = Object.entries(fields).filter(([k, v]) => v && String(v).trim() && !k.startsWith('_'));
  const transporter = makeTransport();
  if (!transporter) {
    const err = new Error('SMTP not configured');
    err.code = 'NO_SMTP';
    throw err;
  }

  const rows = entries.map(([k, v]) =>
    `<tr><td style="padding:8px 14px;font-weight:600;color:#14251f;border-bottom:1px solid #eee">${escapeHtml(LABELS[k] || k)}</td>` +
    `<td style="padding:8px 14px;color:#47554f;border-bottom:1px solid #eee">${escapeHtml(v)}</td></tr>`
  ).join('');

  const text = intro + '\n\n' + entries.map(([k, v]) => `${LABELS[k] || k}: ${v}`).join('\n');
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px">` +
    `<h2 style="color:#1f7a5c;margin:0 0 8px">VidyaSetu Foundation</h2>` +
    `<p style="color:#47554f">${escapeHtml(intro)}</p>` +
    `<table style="border-collapse:collapse;width:100%;border:1px solid #e7e3d8;border-radius:8px;overflow:hidden">${rows}</table>` +
    `<p style="color:#9aa;font-size:12px;margin-top:16px">Sent automatically from the VidyaSetu website.</p></div>`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM || `VidyaSetu Website <${process.env.SMTP_USER}>`,
    to: process.env.MAIL_TO || 'ishitamish10@gmail.com',
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
}

module.exports = { sendSubmission };
