# purchase-app infra

OpenTofu for the `gs://mf-purchase-app` bucket, plus the Stripe payments
Cloud Function (`../payments-api/`) — see `ARCHITECTURE.md` §11.3 for why
this app has that exception.

```bash
cp terraform.tfvars.example terraform.tfvars
# edit terraform.tfvars — set allowed_origins to the portal's + your dev origin(s)
tofu init
tofu plan
tofu apply
```

Remote state lives in `gs://module-federation-lab-tfstate` under the `purchase-app` prefix.

**CORS matters here more than it looks.** The portal fetches `remoteEntry.js`
*and* this app's CSS Module chunks cross-origin. If `allowed_origins` doesn't
include the portal's origin, the widget mounts but renders unstyled — the CSS
chunk 404s or is blocked, not the JS. The same `allowed_origins` list also
gates which origins the payments Cloud Function accepts requests from, and
which `returnOrigin` values it will honor in a Checkout Session's
`return_url` (see `payments-api/index.js`'s `resolveReturnOrigin`).

## One-time: replace the placeholder Stripe secrets

Cloud Functions Gen2 resolves `version = "latest"` at deploy time, so
`tofu apply` seeds each secret with one placeholder version
(`"REPLACE_ME"`) — a secret with zero versions can't be deployed against at
all. The function is live but non-functional (every Stripe call fails)
until you replace both placeholders, from the Stripe dashboard's test-mode
API keys page and the webhook endpoint you register (see below):

```bash
gcloud secrets versions add purchase-app-stripe-secret-key \
  --data-file=- <<< "<your sk_test_... key>"

gcloud secrets versions add purchase-app-stripe-webhook-secret \
  --data-file=- <<< "<your whsec_... signing secret>"
```

Each command adds a *new* version that automatically becomes "latest" —
Cloud Functions picks it up on the next cold start (or trigger a fresh one
with `gcloud functions deploy` / another `tofu apply`, which doesn't
re-seed anything since Terraform only ever tracks the placeholder version
it originally created). Both real values are typed once into these
commands and never written to any file in this repo.

## Registering the webhook

In the Stripe dashboard (test mode), add a webhook endpoint pointing at
`<payments_api_url>/webhook` (see below for the URL), subscribed to
`checkout.session.completed` only. Copy the `whsec_...` it gives you into
`purchase-app-stripe-webhook-secret` above.

## Redeploying the function after a code change

`payments-api/*.js` is zipped and content-addressed by hash in Terraform —
just run `tofu apply` again after editing it; a changed hash triggers a
fresh Cloud Function deployment automatically. Run
`node payments-api/verify-pricing-sync.js` first if you touched
`payments-api/plans.json` / `addons.json`, to make sure they still match
the frontend's copies in `../src/resources/`.

## Get the function's URL (for `API_BASE_URL`)

```bash
tofu output payments_api_url
```

Set this as the `API_BASE_URL` build-time env var, with `API_MODE=live`
(see root `README.md` and `.github/workflows/deploy.yml`).
