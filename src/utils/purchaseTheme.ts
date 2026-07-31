import type { CSSProperties } from 'react';

// App-local design language (CLAUDE.md "Divergence from SCAFFOLD.md"): this
// Frontend Mentor design's palette (marine blue, purplish blue, magnolia...)
// predates and is unrelated to the portal's dark-teal token set in
// tokens.css. Rather than adding it there — which would mean editing the
// portal's copy for one app's benefit, exactly what ARCHITECTURE §1's
// "no portal-team touch" constraint forbids — these hex values are applied
// as inline `--purchase-*` custom properties on this widget's own page root
// only (see PurchasePage.tsx), never on `document.documentElement`. Every
// `.module.css` in this app consumes them via `var(--purchase-*)`, same
// discipline as the shared tokens, just scoped to this widget's subtree.
export const PURCHASE_THEME_VARS: Record<string, string> = {
  '--purchase-color-ink': '#022959',
  '--purchase-color-accent': '#483eff',
  '--purchase-color-highlight': '#bee2fd',
  '--purchase-color-sidebar-tag': '#abbcff',
  '--purchase-color-danger': '#ed3548',
  '--purchase-color-surface': '#f8f9ff',
  '--purchase-color-surface-alt': '#ffffff',
  '--purchase-color-border': '#d6d9e6',
  '--purchase-color-muted': '#9699aa',
  '--purchase-color-page-bg': '#ffffff',
  '--purchase-color-on-highlight': '#000000',
  '--purchase-color-on-sidebar': '#ffffff',
};

export function purchaseThemeStyle(): CSSProperties {
  return PURCHASE_THEME_VARS as CSSProperties;
}
