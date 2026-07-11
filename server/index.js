const express = require('express');
const Stripe = require('stripe');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const stripeSecret = process.env.STRIPE_SECRET;
if(!stripeSecret){
  console.warn('STRIPE_SECRET not set — the server will not create real sessions without it.');
}
const stripe = stripeSecret ? Stripe(stripeSecret) : null;

app.post('/create-checkout-session', async (req, res) => {
  try{
    if(!stripe) return res.status(500).json({error: 'Stripe not configured'});
    const {amount} = req.body; // in smallest currency unit
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{price_data: {currency: 'inr', product_data: {name: 'Donation to VidyaSetu Foundation'}, unit_amount: amount}, quantity: 1}],
      mode: 'payment',
      success_url: req.headers.origin + '/?success=true',
      cancel_url: req.headers.origin + '/?canceled=true'
    });
    res.json({url: session.url});
  }catch(err){
    console.error(err);
    res.status(500).json({error: 'session creation failed'});
  }
});

const port = process.env.PORT || 4242;
app.listen(port, ()=> console.log('Stripe example server listening on', port));
