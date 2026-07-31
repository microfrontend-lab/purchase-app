import { StepNav } from '@/components/StepNav';
import type { StepNavItem } from '@/components/StepNav';
import { usePurchaseForm } from '@/hooks/usePurchaseForm';
import { purchaseThemeStyle } from '@/utils/purchaseTheme';
import { PersonalInfoStep } from './steps/PersonalInfoStep';
import { SelectPlanStep } from './steps/SelectPlanStep';
import { AddonsStep } from './steps/AddonsStep';
import { SummaryStep } from './steps/SummaryStep';
import { ConfirmationStep } from './steps/ConfirmationStep';
import styles from './PurchasePage.module.css';

const STEPS: StepNavItem[] = [
  { index: 1, title: 'Your Info' },
  { index: 2, title: 'Select Plan' },
  { index: 3, title: 'Add-ons' },
  { index: 4, title: 'Summary' },
];

export default function PurchasePage() {
  const form = usePurchaseForm();

  const renderStep = () => {
    if (form.state.submitted) {
      return <ConfirmationStep />;
    }
    switch (form.state.step) {
      case 1:
        return <PersonalInfoStep form={form} />;
      case 2:
        return <SelectPlanStep form={form} />;
      case 3:
        return <AddonsStep form={form} />;
      case 4:
        return <SummaryStep form={form} />;
      default:
        return <PersonalInfoStep form={form} />;
    }
  };

  return (
    <div className={styles.page} style={purchaseThemeStyle()}>
      <div className={styles.nav}>
        <StepNav steps={STEPS} activeStep={form.state.step} onSelect={form.setStep} />
      </div>
      <div className={styles.content}>{renderStep()}</div>
    </div>
  );
}
