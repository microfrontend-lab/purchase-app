import { BrowserRouter, Routes, Route, useInRouterContext } from 'react-router';
import PurchasePage from './pages/PurchasePage';
import CompletePage from './pages/CompletePage';
import { registerReactSingletonCheck } from './utils/reactSingletonCheck';
import type { WidgetProps } from './types/widget';

// Runs once when this module is first evaluated — in both standalone and
// embedded mode, since (unlike bootstrap.tsx) App.tsx runs in both.
registerReactSingletonCheck('purchaseApp');

function AppShell() {
  return (
    <Routes>
      <Route path="/" element={<PurchasePage />} />
      {/* Stripe's return_url target after a redirect-based payment method
          (3DS, etc). Driven entirely by ?session_id=, not wizard state, so
          it's safe to land on directly or refresh — see
          utils/checkoutReturn.ts. */}
      <Route path="/complete" element={<CompletePage />} />
    </Routes>
  );
}

export default function App({ basename = '/' }: WidgetProps) {
  // Standalone mode mounts with no ambient Router, so App must provide one.
  // Embedded mode mounts inside the portal's own <BrowserRouter>, nested
  // under a `path="<route>/*"` — a second <BrowserRouter> there would throw
  // ("You cannot render a <Router> inside another <Router>"). useInRouterContext
  // tells us which case we're in so the same component works both ways.
  const isEmbedded = useInRouterContext();

  if (isEmbedded) {
    return <AppShell />;
  }

  return (
    <BrowserRouter basename={basename}>
      <AppShell />
    </BrowserRouter>
  );
}
