import { loadStripe } from '@stripe/stripe-js';
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js';
import { Text } from '@/components/ui';
import styles from './PaymentPanel.module.css';

const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export interface PaymentPanelProps {
  fetchClientSecret: () => Promise<string>;
  onComplete?: () => void;
}

export function PaymentPanel({ fetchClientSecret, onComplete }: PaymentPanelProps) {
  if (!stripePromise) {
    return (
      <Text muted role="alert">
        Payments are not configured for this deployment (missing publishable key).
      </Text>
    );
  }

  return (
    // No fixed height, no overflow: hidden — the embedded iframe resizes
    // itself as the customer picks a payment method (Stripe's own layout
    // guidance); clipping it here would cut the form off.
    <div className={styles.container}>
      <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret, onComplete }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
