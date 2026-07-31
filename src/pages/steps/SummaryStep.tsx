import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { usePlans } from '@/hooks/usePlans';
import { useAddons } from '@/hooks/useAddons';
import { WizardStep } from '@/components/WizardStep';
import { PaymentPanel } from '@/components/PaymentPanel';
import { Text } from '@/components/ui';
import { calcPrice } from '@/utils/calcPrice';
import { paymentService, ApiError } from '@/services';
import { getCheckoutReturnTarget } from '@/utils/checkoutReturn';
import type { PurchaseFormController } from '@/hooks/usePurchaseForm';
import type { AddonId } from '@/types/addon';
import styles from './SummaryStep.module.css';

// See CLAUDE.md "Divergence from SCAFFOLD.md" — this is the existing
// API_MODE=mock|live switch (services/http/client.ts), reused rather than a
// new flag. Mock mode keeps today's instant "Confirm" as its demo path.
const IS_LIVE = process.env.API_MODE === 'live';

export interface SummaryStepProps {
  form: PurchaseFormController;
}

export function SummaryStep({ form }: SummaryStepProps) {
  const { state, setStep, confirm } = form;
  const { data: plans, status: plansStatus } = usePlans();
  const { data: addons, status: addonsStatus } = useAddons();
  const [showPayment, setShowPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const navigate = useNavigate();
  const sessionIdRef = useRef<string | null>(null);

  const isLoading = plansStatus !== 'success' || addonsStatus !== 'success';
  const selectedPlan = plans.find((plan) => plan.id === state.planId) ?? null;
  const selectedAddons = addons.filter((addon) => state.addonSelections[addon.id]);

  const totalPrice = selectedPlan
    ? (state.isMonth ? selectedPlan.monthPrice : selectedPlan.yearPrice) +
      selectedAddons.reduce(
        (sum, addon) => sum + (state.isMonth ? addon.monthPrice : addon.yearPrice),
        0,
      )
    : 0;

  // Depends only on stable state slices (planId/isMonth are primitives;
  // personalInfo/addonSelections are only replaced by the reducer when they
  // actually change) — never on a freshly-derived array — so this stays the
  // same function across re-renders. EmbeddedCheckoutProvider creates a new
  // Checkout Session every time this identity changes, per Stripe's own
  // integration warning.
  const fetchClientSecret = useCallback(async () => {
    const { planId, isMonth, personalInfo, addonSelections } = state;
    if (!planId) throw new Error('No plan selected');

    const addonIds = (Object.keys(addonSelections) as AddonId[]).filter(
      (id) => addonSelections[id],
    );
    const { returnOrigin, returnPath } = getCheckoutReturnTarget();

    try {
      const { clientSecret, sessionId } = await paymentService.createCheckout({
        planId,
        addonIds,
        isMonth,
        email: personalInfo.email,
        name: personalInfo.name,
        returnOrigin,
        returnPath,
      });
      sessionIdRef.current = sessionId;
      setPaymentError(null);
      return clientSecret;
    } catch (err) {
      setPaymentError(err instanceof ApiError ? err.message : 'Could not start checkout.');
      throw err;
    }
    // Deliberately narrow: `state` itself is a new object on every dispatch
    // (including unrelated ones like step navigation), so depending on it
    // directly would recreate this callback — and Stripe would create a new
    // Checkout Session — on every render. These four fields are the only
    // ones that change what gets charged.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.planId, state.isMonth, state.personalInfo, state.addonSelections]);

  const handleConfirm = () => {
    if (IS_LIVE) {
      setShowPayment(true);
      return;
    }
    confirm();
  };

  // The non-redirect happy path (most cards): Stripe's own iframe reports
  // completion without leaving the page. Rather than a second "thank you"
  // rendered inline here, route through the same /complete page the
  // redirect-based methods (3DS, etc.) land on via return_url — one place
  // that fetches and shows the real order, instead of two.
  const handlePaymentComplete = () => {
    if (sessionIdRef.current) {
      navigate(`/complete?session_id=${sessionIdRef.current}`);
    }
  };

  if (showPayment) {
    return (
      <div className={styles.paymentContainer}>
        <Text as="h1" size="xl">
          Payment
        </Text>
        <button type="button" className={styles.cancelButton} onClick={() => setShowPayment(false)}>
          Cancel and go back
        </button>
        {paymentError && (
          <Text muted role="alert">
            {paymentError}
          </Text>
        )}
        <PaymentPanel fetchClientSecret={fetchClientSecret} onComplete={handlePaymentComplete} />
      </div>
    );
  }

  return (
    <WizardStep
      header="Finishing up"
      subheader="Double-check everything looks OK before confirming."
      onNext={handleConfirm}
      onPrev={() => setStep(state.step - 1)}
      showPrev
      nextButtonLabel="Confirm"
    >
      {isLoading && <Text muted>Loading summary…</Text>}
      {!isLoading && !selectedPlan && (
        <Text muted>No plan selected — go back and pick one.</Text>
      )}
      {!isLoading && selectedPlan && (
        <div className={styles.container}>
          <div className={styles.card}>
            <div className={styles.planRow}>
              <div className={styles.planInfo}>
                <Text as="p">{`${selectedPlan.title} (${state.isMonth ? 'Monthly' : 'Annually'})`}</Text>
                <button type="button" className={styles.changeButton} onClick={() => setStep(2)}>
                  Change
                </button>
              </div>
              <Text as="p" className={styles.planPrice}>
                {calcPrice(selectedPlan.monthPrice, selectedPlan.yearPrice, state.isMonth)}
              </Text>
            </div>
            {selectedAddons.length > 0 && <hr className={styles.divider} />}
            {selectedAddons.map((addon) => (
              <div className={styles.addonRow} key={addon.id}>
                <Text muted size="sm">
                  {addon.title}
                </Text>
                <Text size="sm" className={styles.addonPrice}>
                  {calcPrice(addon.monthPrice, addon.yearPrice, state.isMonth, true)}
                </Text>
              </div>
            ))}
          </div>
          <div className={styles.totalRow}>
            <Text muted size="sm">
              {`Total (${state.isMonth ? 'per month' : 'per year'})`}
            </Text>
            <Text size="lg" className={styles.totalPrice}>
              {calcPrice(totalPrice, totalPrice, state.isMonth)}
            </Text>
          </div>
        </div>
      )}
    </WizardStep>
  );
}
