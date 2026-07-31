# purchase-app

Standalone 4-step subscription checkout wizard, and a remote in the
`microfrontend-lab` micro frontend POC. Runs fully on its own; the portal is
optional.

See [`CLAUDE.md`](./CLAUDE.md) for the architecture docs this app must
conform to.

## Run standalone

Requires Node 24 (`.nvmrc`).

```bash
pnpm install
pnpm dev
```

Open http://localhost:3006 — fully styled, no other repo running.

## What it does

A subscription purchase flow, migrated from a Frontend Mentor "multi-step
form" solution: personal info → plan selection (monthly/yearly billing) →
add-ons → summary → confirmation. Plan and add-on catalogs come from a mock
services layer (`services/`, `resources/*.json`); everything else is
client-side wizard state.

## Exposed module

| | |
|---|---|
| MF container name | `purchaseApp` |
| Exposed module | `./PurchaseWidget` |
| `remoteEntry.js` | `http://localhost:3006/remoteEntry.js` (dev) |
| Props | `WidgetProps` — `basename`, `user`, `theme` (all optional; see `src/types/widget.ts`) |

## Routes

| Path | Page |
|---|---|
| `/` | Purchase wizard (steps are internal state, not sub-routes) |

Embedded under the portal's `/apps/purchase` prefix, this becomes
`/apps/purchase`.

## Registry entry

```json
{
  "name": "purchaseApp",
  "url": "https://storage.googleapis.com/mf-purchase-app/remoteEntry.js",
  "module": "./PurchaseWidget",
  "route": "/apps/purchase",
  "title": "Purchase",
  "icon": "credit-card",
  "enabled": true
}
```

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Dev server on :3006 |
| `pnpm build` | Production build → `dist/` |
| `pnpm preview` | Serve `dist/` locally |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` / `lint:fix` | ESLint |
| `pnpm stylelint` | Stylelint on `*.module.css` |
| `pnpm test` | Vitest |

## Deploy

`.github/workflows/deploy.yml` builds and syncs `dist/` to
`gs://mf-purchase-app` on push to `main`, via Workload Identity Federation.
`remoteEntry.js` and `index.html` are uploaded with `Cache-Control: no-cache`;
hashed chunks get a one-year immutable cache. See `infra/README.md` for the
bucket Terraform.
