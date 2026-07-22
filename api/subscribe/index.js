const { sendSubmission } = require('../shared/mailer');

const json = (status, body) => ({ status, headers: { 'Content-Type': 'application/json' }, body });

module.exports = async function (context, req) {
  const b = (req && req.body) || {};
  if (!b.email) {
    context.res = json(400, { ok: false, error: 'Please enter your email address.' });
    return;
  }
  try {
    await sendSubmission({
      subject: 'New Newsletter Subscription — VidyaSetu',
      intro: 'Someone subscribed to the VidyaSetu newsletter:',
      fields: b,
      replyTo: b.email,
    });
    context.res = json(200, { ok: true });
  } catch (e) {
    if (e.code === 'NO_SMTP') {
      context.res = json(503, { ok: false, error: 'Email service is not configured on the server yet.' });
    } else {
      context.log('subscribe mail error:', e.message);
      context.res = json(500, { ok: false, error: 'Sorry, we could not send your message. Please try again later.' });
    }
  }
};
