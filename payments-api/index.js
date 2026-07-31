const functions = require('@google-cloud/functions-framework');
const Stripe = require('stripe');
const { priceSelection, CURRENCY } = require('./pricing');

// ARCHITECTURE.md §11.3 — purchase-app's Stripe payments Cloud Function.
// Test mode only. No database: the Checkout Session is the order record.

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Same allowlist pattern as country-browser-app/proxy/index.js: this widget
// is legitimately fetched from more than one origin (its own bucket, the
// portal when embedded, localhost in dev), so there is no single fixed
// origin to echo back the way a plain single-origin SPA would have.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

functions.http('payments', async (req, res) => {
  const origin = req.get('Origin');
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
  }
  res.set('Vary', 'Origin');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Stripe-Signature');

  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Max-Age', '3600');
    res.status(204).send('');
    return;
  }

  const path = req.path.replace(/\/+$/, '') || '/';

  try {
    if (req.method === 'POST' && path === '/checkout') {
      await createCheckout(req, res);
      return;
    }
    if (req.method === 'GET' && path.startsWith('/checkout/')) {
      await getCheckout(req, res);
      return;
    }
    if (req.method === 'POST' && path === '/webhook') {
      await handleWebhook(req, res);
      return;
    }
    res.status(404).json({ error: 'not_found' });
  } catch (err) {
    console.error(err);
    res.status(err.statusCode ?? 500).json({ error: err.message });
  }
});

// Only accept a client-supplied return origin if it's one we already allow.
// This app has no single fixed origin (see ALLOWED_ORIGINS above), so the
// frontend tells us where it's running — but a redirect target must still
// be validated, not trusted outright. Falls back to the first configured
// origin so this never throws on a missing/unexpected value.
function resolveReturnOrigin(candidate) {
  if (candidate && ALLOWED_ORIGINS.includes(candidate)) return candidate;
  return ALLOWED_ORIGINS[0];
}

async function createCheckout(req, res) {
  const {
    planId,
    addonIds = [],
    isMonth,
    email,
    name,
    returnOrigin,
    returnPath = '/complete',
  } = req.body ?? {};

  const { lines, totalCents } = priceSelection({ planId, addonIds, isMonth });

  const origin = resolveReturnOrigin(returnOrigin);
  const normalizedPath = returnPath.startsWith('/') ? returnPath : `/${returnPath}`;

  const session = await stripe.checkout.sessions.create({
    ui_mode: 'embedded',
    mode: 'payment',
    line_items: lines.map((l) => ({
      quantity: l.qty,
      price_data: {
        currency: CURRENCY,
        unit_amount: l.unitCents,
        product_data: { name: l.label },
      },
    })),
    // Stripe rejects an empty string as an invalid email — omit the field
    // entirely rather than forward whatever the client sent, so someone who
    // reaches this step without filling in Personal Info (nav allows
    // jumping to any step) still gets a working Checkout Session; Stripe's
    // own form just asks for an email itself in that case.
    ...(email ? { customer_email: email } : {}),
    metadata: {
      planId,
      isMonth: String(isMonth),
      addonIds: addonIds.join(','),
      name: name ?? '',
    },
    return_url: `${origin}${normalizedPath}?session_id={CHECKOUT_SESSION_ID}`,
  });

  res.json({ clientSecret: session.client_secret, sessionId: session.id, totalCents, lines });
}

async function getCheckout(req, res) {
  const id = req.path.split('/').pop();
  const session = await stripe.checkout.sessions.retrieve(id);
  res.json({
    status: session.status, // open | complete | expired
    paymentStatus: session.payment_status, // paid | unpaid | no_payment_required
    amountTotal: session.amount_total,
    email: session.customer_details?.email ?? null,
    planId: session.metadata?.planId ?? null,
  });
}

async function handleWebhook(req, res) {
  let event;
  try {
    // req.rawBody is provided by the functions framework — req.body is
    // already JSON-parsed and re-serialized, which fails Stripe's signature
    // check (it signs the exact bytes it sent). This is the single most
    // likely thing to break here.
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      req.headers['stripe-signature'],
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.warn('bad webhook signature', err.message);
    res.status(400).send('invalid signature');
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    console.log('paid', {
      sessionId: session.id,
      amount: session.amount_total,
      plan: session.metadata?.planId,
      email: session.customer_details?.email,
    });
    // Showcase: log only, no persistence — see ARCHITECTURE.md §11.3 / §16.
    // A real system would mark the order paid here, keyed on event.id for
    // idempotency (Stripe retries and delivers at-least-once).
  }

  res.status(204).send('');
}
