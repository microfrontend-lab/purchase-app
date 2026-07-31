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
- Routes: `/` (purchase wizard; the 4 steps are internal state, not sub-routes)
- Bucket: `gs://mf-purchase-app`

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
