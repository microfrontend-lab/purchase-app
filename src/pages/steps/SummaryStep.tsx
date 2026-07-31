import { usePlans } from '@/hooks/usePlans';
import { useAddons } from '@/hooks/useAddons';
import { WizardStep } from '@/components/WizardStep';
import { Text } from '@/components/ui';
import { calcPrice } from '@/utils/calcPrice';
import type { PurchaseFormController } from '@/hooks/usePurchaseForm';
import styles from './SummaryStep.module.css';

export interface SummaryStepProps {
  form: PurchaseFormController;
}

export function SummaryStep({ form }: SummaryStepProps) {
  const { state, setStep, confirm } = form;
  const { data: plans, status: plansStatus } = usePlans();
  const { data: addons, status: addonsStatus } = useAddons();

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

  return (
    <WizardStep
      header="Finishing up"
      subheader="Double-check everything looks OK before confirming."
      onNext={confirm}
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
