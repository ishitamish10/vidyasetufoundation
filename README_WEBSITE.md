# VidyaSetu Foundation Website — Local Instructions

Files created:
- index.html (home)
- volunteer.html
- donate.html
- gallery.html
- about.html
- contact.html
- assets/css/styles.css
- assets/js/main.js

Colors and fonts
- Colors are defined in `assets/css/styles.css` using CSS variables: `--white`, `--green`, `--gold`.
- The requested fonts (`Aptos Slab` and `Arial Nova`) are referenced as `@font-face` placeholders in the same CSS file. To use them, put your font files into `assets/fonts/` and update the `@font-face` `src` to point to the `.woff2` files.
- The main title uses a readable cursive font loaded from Google Fonts (`Great Vibes`). You can change it in the HTML head (`<link>` for Google Fonts) or replace with another font.

Background image
- Default CSS variable is set to `assets/images/bg.jpg` in `assets/css/styles.css` (see `--bg-image`).
- You can change the background image in two places:
  - Edit the `data-bg` attribute on the `<body>` tag in any page (e.g. `data-bg="assets/images/your-bg.jpg"`) and `assets/js/main.js` will set the CSS variable at runtime.
  - Or open `assets/css/styles.css` and change `--bg-image: url('assets/images/bg.jpg');` to the image path you prefer.

Where to upload pictures
- Put header/background images in: `assets/images/` (create if missing).
- Put gallery images in: `assets/images/gallery/` (create if missing). The sample gallery expects files like `1.jpg`, `2.jpg`, `3.jpg`.

Social links
- Edit links in `index.html` for WhatsApp (element `#whatsapp-link`) and Instagram (`#instagram-link`). Replace the placeholder phone number and handle with your real ones.

Fonts installation (suggested)
1. Create `assets/fonts/`
2. Place `AptosSlab-Black.woff2` and `ArialNova-Regular.woff2` there
3. Update the `@font-face` declarations in `assets/css/styles.css` to point to the files, for example:

   src: url('../fonts/AptosSlab-Black.woff2') format('woff2');

Next steps
- Review the pages locally by opening the HTML files in a browser.
- If you'd like, I can add a simple build step, a live-reload dev server, or convert this into a small static site generator setup.

Donations
- PayPal: edit `donate.html` and replace `YOUR_BUTTON_ID` in the PayPal link with your hosted button id. Example link:

  https://www.paypal.com/donate?hosted_button_id=YOUR_BUTTON_ID

- UPI: replace `assets/images/upi-qr.svg` with your UPI QR image (recommended PNG or JPG) in `assets/images/` and update the path in `donate.html` if different.

- Stripe: for Stripe Checkout you'll need a small server endpoint. If you want, I can add a minimal Stripe Checkout example (requires Stripe keys).
