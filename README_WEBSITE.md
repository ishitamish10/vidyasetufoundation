# VidyaSetu Foundation — Website

A volunteer-powered NGO site: volunteers enroll to teach children future-ready
tech skills (coding, AI, digital literacy). Static front-end + a small Node/Express
backend that emails volunteer enrollments and newsletter signups.

## Pages
- `index.html` — home (hero, impact, what we teach, how to volunteer, testimonial)
- `about.html` — story, mission/vision/values, impact
- `volunteer.html` — roles + **enrollment form** (emails submissions)
- `donate.html` — donation tiers + payment options
- `gallery.html` — photo grid
- `contact.html` — info + contact form

## Run locally (with email sending)
1. Install dependencies:
   ```
   npm install
   ```
2. Create your environment file and add SMTP credentials:
   ```
   copy .env.example .env      (Windows)   /   cp .env.example .env   (mac/Linux)
   ```
   Edit `.env`. For Gmail: turn on 2-Step Verification, create an **App Password**
   at https://myaccount.google.com/apppasswords, and paste it as `SMTP_PASS`.
3. Start the server:
   ```
   npm start
   ```
   Open http://localhost:3000

Form submissions are emailed to the address in `MAIL_TO` (default
`ishitamish10@gmail.com`). Until `.env` is configured, submissions are logged to
the server console instead of emailed (nothing is lost).

> If port 3000 is busy, set another port: `PORT=5000 npm start` (Windows PowerShell:
> `$env:PORT=5000; npm start`).

## Where email goes
- Volunteer enrollment  → `POST /api/enroll`   → email "New Volunteer Enrollment"
- Newsletter signup      → `POST /api/subscribe` → email "New Newsletter Subscription"

Change the recipient in `.env` (`MAIL_TO`).

## Images
- Optimized photos live in `assets/images/photos/`.
- To swap a photo, replace the file (any size works — the CSS crops with
  `object-fit: cover`) or point the `<img src>` at your own file.
- Gallery: edit the `<figure>` items in `gallery.html`.

## Customise before going live
- Payment details in `donate.html`: PayPal button ID, Stripe link, bank/UPI info,
  and the UPI QR image at `assets/images/upi-qr.svg`.
- Social links + phone/email in the footer and `contact.html`.
- Colors and fonts: CSS variables at the top of `assets/css/styles.css`.

## Deploying
Any Node host works (Render, Railway, a VPS, etc.). Set the same environment
variables in the host's dashboard. For a purely static host (Netlify/GitHub Pages)
you'd instead point the forms at a service like Formspree — set each form's
`data-endpoint` to the Formspree URL and no server is needed.
