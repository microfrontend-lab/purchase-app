# purchase-app

Remote application in the `microfrontend-lab` micro frontend POC.

## Required reading

Before generating or modifying code, read:
- `../mf-registry/ARCHITECTURE.md` — system architecture, federation config, shared deps
- `../mf-registry/SCAFFOLD.md` — folder structure, CSS Modules rules, services layer

Source: https://github.com/microfrontend-lab/mf-registry

## This app

- Exposed module: `./PurchaseWidget`
- Dev port: 3006
- Routes: `/` (purchase wizard; the 4 steps are internal state, not
  sub-routes), `/complete` (post-payment status, driven by `?session_id=`)
- Bucket: `gs://mf-purchase-app`
- Payments backend: `payments-api/` — Cloud Function, see below and
  `ARCHITECTURE.md` §11.3

Migrated from https://github.com/rogozinds/multi-step-form (a Next.js +
jotai Frontend Mentor solution) to this repo's stack: React 19, Rspack +
Module Federation, CSS Modules, React Router v7 declarative mode, no jotai
(a single `usePurchaseForm` reducer replaces its one atom).

## Divergence from SCAFFOLD.md

**App-local color palette, not portal tokens.** This design's entire palette
(marine blue `#022959`, purplish blue `#483eff`, pastel/light blue, magnolia,
strawberry red, cool gray) predates and is unrelated to the portal's
dark-teal token set in `tokens.css`. Following `pomodoro-app`'s accent-color
precedent, these hex values live in `utils/purchaseTheme.ts` and are applied
as inline `--purchase-*` custom properties on this widget's own page root
(`PurchasePage.tsx`) — never on `document.documentElement`. Every
`.module.css` in this app consumes them via `var(--purchase-*)`, alongside
the shared, non-color tokens (spacing, radius, font-size/weight) from the
byte-identical `tokens.css`, which stays untouched. This is a fixed brand
look by design (like a checkout widget keeping consistent branding
regardless of host theme), not something that adapts to the portal's
dark/light toggle.

**Art is inlined, not served from `/public`.** The source app referenced 5
plan/status icon SVGs and 2 sidebar background SVGs by absolute path
(`/images/...`), which resolves against whichever origin the page is on —
correct standalone, but 404s once embedded in the portal (the portal's own
origin has no such path). All 7 are small and self-contained, so they're
inlined instead: the 5 icons as React components in `components/icons/`,
the 2 sidebar backgrounds as `data:image/svg+xml;base64,...` in
`StepNav.module.css`. This also drops the source's bundled Ubuntu `.ttf`
files, replaced by the shared `var(--font-family-base)` system stack, per
every other app's no-webfont-load precedent.

**A real (test-mode) Stripe payments backend — `payments-api/`.** Like
`country-browser-app`'s `proxy/`, this is a second exception to "no real
backend" (ARCHITECTURE §16), following the exact same shape: a Cloud
Function living in this repo, provisioned by this app's own `infra/`,
deployed manually via `tofu apply`, never CI. See `ARCHITECTURE.md` §11.3
for the full rationale. Specifics worth knowing while touching this code:

- **`API_MODE` gates the *payment*, not the catalog.** `SummaryStep` reads
  `IS_LIVE = process.env.API_MODE === 'live'` to decide whether "Confirm"
  keeps today's instant transition to `ConfirmationStep` (mock, the
  default) or creates a real Checkout Session and mounts `<PaymentPanel>`
  (live). This is deliberately narrower than SCAFFOLD §5's usual
  mock/live split: the plan/add-on catalog (`purchase.service.ts`) has no
  live counterpart at all — `payments-api` doesn't serve `/plans` or
  `/addons`, only checkout — so it always reads from the mock adapter
  regardless of `API_MODE`. Routing catalog reads through the same
  mode-branching client `payments-api` calls go through was tried first and
  breaks: in live mode it 404s against a function that was never meant to
  serve them. `payment.service.ts` accordingly has its own small
  live-only fetch (targeting `API_BASE_URL`) rather than sharing a generic
  client with `purchase.service.ts`.
- **One-time charge, not a subscription.** `mode: 'payment'`, not
  `'subscription'` — the monthly/yearly toggle just picks which one-time
  price to charge once. This is a showcase simplification, not an oversight.
- **Pricing catalog is a hand-kept copy, not an import.** ARCHITECTURE §7
  forbids a shared package here same as anywhere else in this org.
  `payments-api/plans.json` / `addons.json` are byte-identical twins of
  `src/resources/plans.json` / `addons.json` — run
  `node payments-api/verify-pricing-sync.js` after editing either side.
- **One `/complete` page handles both success paths.** The common
  non-redirect case (`onComplete` callback) and the redirect-based case
  (3DS, via Stripe's required `return_url`) both end up navigating to
  `/complete?session_id=...`, which fetches the real order once via
  `paymentService.getCheckoutStatus`. `ConfirmationStep` (mock mode's static
  "Thank you") is intentionally left alone — it's the offline/no-backend
  fallback, not something that also needs to display real order data.
- **`return_url`'s origin is validated, not trusted.** This widget has no
  single fixed origin (its own bucket, the portal when embedded, localhost
  in dev), so the frontend computes and sends its own `returnOrigin` /
  `returnPath` (`utils/checkoutReturn.ts`); `payments-api/index.js` only
  honors it if it's in the same `ALLOWED_ORIGINS` allowlist already used for
  CORS, falling back to the first configured origin otherwise.
