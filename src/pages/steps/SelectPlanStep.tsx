import { usePlans } from '@/hooks/usePlans';
import { WizardStep } from '@/components/WizardStep';
import { PlanCard } from '@/components/PlanCard';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { Text } from '@/components/ui';
import type { PurchaseFormController } from '@/hooks/usePurchaseForm';
import styles from './SelectPlanStep.module.css';

export interface SelectPlanStepProps {
  form: PurchaseFormController;
}

export function SelectPlanStep({ form }: SelectPlanStepProps) {
  const { state, setStep, selectPlan, setBillingPeriod } = form;
  const { data: plans, status, error } = usePlans();

  return (
    <WizardStep
      header="Select your plan"
      subheader="You have the option of monthly or yearly billing."
      onNext={() => setStep(state.step + 1)}
      onPrev={() => setStep(state.step - 1)}
      showPrev
    >
      {status === 'loading' && <Text muted>Loading plans…</Text>}
      {status === 'error' && <Text muted>{error?.message ?? 'Could not load plans.'}</Text>}
      {status === 'success' && plans.length === 0 && <Text muted>No plans available.</Text>}
      {status === 'success' && plans.length > 0 && (
        <div className={styles.list}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              selected={state.planId === plan.id}
              isMonth={state.isMonth}
              onSelect={() => selectPlan(plan.id)}
            />
          ))}
        </div>
      )}
      <ToggleSwitch
        leftLabel="Monthly"
        rightLabel="Yearly"
        checked={state.isMonth}
        onChange={setBillingPeriod}
      />
    </WizardStep>
  );
}
