# Stripe Checkout Example

Files added:
- `donate_stripe.html` — client page that calls the server endpoint.
- `server/index.js` — minimal Express server that creates Checkout Sessions.
- `server/package.json` — server dependencies.

Setup
1. Create Stripe keys and set the secret key as `STRIPE_SECRET` environment variable.
2. Install server deps and run the server (from `/server`):

   ```bash
   cd server
   npm install
   STRIPE_SECRET=sk_test_... npm start
   ```

3. Open `donate_stripe.html` in the same host (or configure CORS) and click Donate. The demo sends the amount (in paise) in the POST body (example: 50000 = ₹500.00).

Warning: Do not commit your real Stripe secret key to the repository. Use environment variables or a secrets manager.
