const plans = require('./plans.json');
const addons = require('./addons.json');

// Copied from ../src/resources/{plans,addons}.json — see verify-pricing-sync.js.
// ARCHITECTURE.md §7: no shared package between an app and its backend, so
// this is a hand-kept twin, not an import.
const plansById = Object.fromEntries(plans.map((p) => [p.id, p]));
const addonsById = Object.fromEntries(addons.map((a) => [a.id, a]));

const CURRENCY = 'usd';

function centsFor(item, isMonth) {
  return Math.round((isMonth ? item.monthPrice : item.yearPrice) * 100);
}

/** Single source of truth for the charge. The browser sends a selection; this recomputes the price. */
function priceSelection({ planId, addonIds = [], isMonth }) {
  const plan = plansById[planId];
  if (!plan) throw new Error(`unknown plan: ${planId}`);

  const lines = [{ label: plan.title, unitCents: centsFor(plan, isMonth), qty: 1 }];

  for (const id of new Set(addonIds)) {
    const addon = addonsById[id];
    if (!addon) throw new Error(`unknown addon: ${id}`);
    lines.push({ label: addon.title, unitCents: centsFor(addon, isMonth), qty: 1 });
  }

  return {
    lines,
    totalCents: lines.reduce((sum, l) => sum + l.unitCents * l.qty, 0),
  };
}

module.exports = { priceSelection, CURRENCY };
