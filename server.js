/**
 * VidyaSetu Foundation — website + email backend
 * Serves the static site and sends volunteer enrollments & newsletter
 * signups to your inbox via SMTP (Nodemailer).
 *
 * Setup:
 *   1. npm install
 *   2. Copy .env.example to .env and fill in your SMTP credentials
 *      (Gmail users: create an "App Password" — see .env.example).
 *   3. npm start   →   http://localhost:3000
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const MAIL_TO = process.env.MAIL_TO || 'ishitamish10@gmail.com';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Serve the static website (index.html, assets, etc.) ----
app.use(express.static(__dirname, { extensions: ['html'] }));

// ---- Email transport (created only if SMTP is configured) ----
function makeTransport() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}
const transporter = makeTransport();
if (!transporter) {
  console.warn('\n⚠  SMTP not configured — form submissions will be logged to the console but NOT emailed.');
  console.warn('   Copy .env.example to .env and add your credentials to enable email.\n');
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// Nicer labels for known field keys
const LABELS = {
  fname: 'First name', lname: 'Last name', email: 'Email', phone: 'Phone / WhatsApp',
  role: 'Preferred role', skills: 'Key skills', avail: 'Availability', mode: 'Preferred mode',
  msg: 'Message', name: 'Name', subject: 'Subject', message: 'Message',
};

async function sendSubmission({ subject, intro, fields, replyTo }) {
  const entries = Object.entries(fields).filter(([k, v]) => v && String(v).trim() && !k.startsWith('_'));

  if (!transporter) {
    // Fallback: don't lose the submission — log it.
    console.log('\n📩  New submission (email not sent — SMTP off):');
    console.log('   Subject:', subject);
    entries.forEach(([k, v]) => console.log('   -', (LABELS[k] || k) + ':', v));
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
    to: MAIL_TO,
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
}

function handleError(res, e) {
  if (e.code === 'NO_SMTP') {
    return res.status(503).json({ ok: false, error: 'Email service is not configured on the server yet.' });
  }
  console.error('Email error:', e.message);
  return res.status(500).json({ ok: false, error: 'Sorry, we could not send your message. Please try again later.' });
}

// ---- Volunteer enrollment ----
app.post('/api/enroll', async (req, res) => {
  const b = req.body || {};
  if (!b.fname || !b.email) return res.status(400).json({ ok: false, error: 'Please provide at least your name and email.' });
  try {
    await sendSubmission({
      subject: `New Volunteer Enrollment — ${b.fname} ${b.lname || ''}`.trim(),
      intro: 'A new volunteer has enrolled via the VidyaSetu website:',
      fields: b,
      replyTo: b.email,
    });
    res.json({ ok: true });
  } catch (e) { handleError(res, e); }
});

// ---- Newsletter subscription ----
app.post('/api/subscribe', async (req, res) => {
  const b = req.body || {};
  if (!b.email) return res.status(400).json({ ok: false, error: 'Please enter your email address.' });
  try {
    await sendSubmission({
      subject: 'New Newsletter Subscription — VidyaSetu',
      intro: 'Someone subscribed to the VidyaSetu newsletter:',
      fields: b,
      replyTo: b.email,
    });
    res.json({ ok: true });
  } catch (e) { handleError(res, e); }
});

app.listen(PORT, () => console.log(`\n✓ VidyaSetu site running at http://localhost:${PORT}\n`));
