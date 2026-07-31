import { useAddons } from '@/hooks/useAddons';
import { WizardStep } from '@/components/WizardStep';
import { AddonRow } from '@/components/AddonRow';
import { Text } from '@/components/ui';
import type { PurchaseFormController } from '@/hooks/usePurchaseForm';
import styles from './AddonsStep.module.css';

export interface AddonsStepProps {
  form: PurchaseFormController;
}

export function AddonsStep({ form }: AddonsStepProps) {
  const { state, setStep, toggleAddon } = form;
  const { data: addons, status, error } = useAddons();

  return (
    <WizardStep
      header="Pick add-ons"
      subheader="Add-ons help enhance your gaming experience."
      onNext={() => setStep(state.step + 1)}
      onPrev={() => setStep(state.step - 1)}
      showPrev
    >
      {status === 'loading' && <Text muted>Loading add-ons…</Text>}
      {status === 'error' && <Text muted>{error?.message ?? 'Could not load add-ons.'}</Text>}
      {status === 'success' && addons.length === 0 && <Text muted>No add-ons available.</Text>}
      {status === 'success' && addons.length > 0 && (
        <div className={styles.list}>
          {addons.map((addon) => (
            <AddonRow
              key={addon.id}
              addon={addon}
              selected={state.addonSelections[addon.id]}
              isMonth={state.isMonth}
              onToggle={(selected) => toggleAddon(addon.id, selected)}
            />
          ))}
        </div>
      )}
    </WizardStep>
  );
}
