import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { paymentService, ApiError } from '@/services';
import { Text } from '@/components/ui';
import { ThankYouIcon } from '@/components/icons';
import { purchaseThemeStyle } from '@/utils/purchaseTheme';
import type { CheckoutStatus } from '@/types/payment';
import styles from './CompletePage.module.css';

type LoadState = 'loading' | 'error' | 'success';

export default function CompletePage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState<LoadState>('loading');
  const [order, setOrder] = useState<CheckoutStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('No checkout session was provided.');
      setStatus('error');
      return;
    }
    paymentService
      .getCheckoutStatus(sessionId)
      .then((result) => {
        setOrder(result);
        setStatus('success');
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : 'Could not confirm this payment.');
        setStatus('error');
      });
  }, [sessionId]);

  return (
    <div className={styles.page} style={purchaseThemeStyle()}>
      <div className={styles.card}>
        {status === 'loading' && <Text muted>Confirming your payment…</Text>}

        {status === 'error' && (
          <Text muted role="alert">
            {error}
          </Text>
        )}

        {status === 'success' && order && order.paymentStatus === 'paid' && (
          <>
            <ThankYouIcon />
            <Text as="h1" size="xl">
              Thank you!
            </Text>
            <Text as="p" muted>
              {order.email ? `A receipt was sent to ${order.email}. ` : ''}
              Thanks for confirming your subscription! We hope you have fun using our platform.
            </Text>
          </>
        )}

        {status === 'success' && order && order.paymentStatus !== 'paid' && (
          <Text muted role="alert">
            {`This payment was not completed (${order.paymentStatus}). Go back and try again.`}
          </Text>
        )}
      </div>
    </div>
  );
}
