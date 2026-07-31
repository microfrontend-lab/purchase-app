const fs = require('node:fs');
const path = require('node:path');

// Drift check for the copy-not-package trade in ARCHITECTURE.md §7: this
// folder's plans.json/addons.json must stay byte-identical to the frontend's
// ../src/resources/ copies, since this is what the function actually charges.
// Run manually before `tofu apply` — deploy here is manual, not CI, so
// nothing else runs this automatically.
const pairs = [
  ['plans.json', '../src/resources/plans.json'],
  ['addons.json', '../src/resources/addons.json'],
];

let ok = true;
for (const [local, upstream] of pairs) {
  const a = fs.readFileSync(path.join(__dirname, local), 'utf8');
  const b = fs.readFileSync(path.join(__dirname, upstream), 'utf8');
  if (a !== b) {
    ok = false;
    console.error(`DRIFT: ${local} does not match ${upstream}`);
  }
}

if (!ok) {
  console.error("\nPricing catalogs have drifted — update payments-api's copy before deploying.");
  process.exit(1);
}

console.log('Pricing catalogs match.');
