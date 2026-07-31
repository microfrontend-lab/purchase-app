/**
 * Where Stripe should send the browser back to after a redirect-based
 * payment method (3DS, etc). Computed from the current location rather than
 * a fixed origin: this widget's real origin differs between standalone and
 * embedded-in-portal, and the wizard always mounts at its own basename root
 * (the Route path here is "/"), so `location.pathname` already *is* that
 * basename. The function validates this against its own origin allowlist
 * before using it — see payments-api/index.js's resolveReturnOrigin.
 */
export function getCheckoutReturnTarget(): { returnOrigin: string; returnPath: string } {
  const base = window.location.pathname.replace(/\/$/, '');
  return {
    returnOrigin: window.location.origin,
    returnPath: `${base}/complete`,
  };
}
