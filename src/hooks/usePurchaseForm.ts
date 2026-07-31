import { useCallback, useReducer } from 'react';
import type { AddonId } from '@/types/addon';
import type { PlanId } from '@/types/plan';
import type { PersonalInfo, PurchaseFormState } from '@/types/purchaseForm';

const initialAddonSelections: Record<AddonId, boolean> = {
  online_service: false,
  large_storage: false,
  custom_profile: false,
};

const initialState: PurchaseFormState = {
  step: 1,
  personalInfo: { name: '', email: '', phone: '' },
  planId: 'arcade',
  isMonth: true,
  addonSelections: { ...initialAddonSelections },
  submitted: false,
};

type Action =
  | { type: 'setStep'; step: number }
  | { type: 'setPersonalInfo'; personalInfo: PersonalInfo }
  | { type: 'selectPlan'; planId: PlanId }
  | { type: 'setBillingPeriod'; isMonth: boolean }
  | { type: 'toggleAddon'; addonId: AddonId; selected: boolean }
  | { type: 'confirm' };

function reducer(state: PurchaseFormState, action: Action): PurchaseFormState {
  switch (action.type) {
    case 'setStep':
      return { ...state, step: action.step };
    case 'setPersonalInfo':
      return { ...state, personalInfo: action.personalInfo };
    case 'selectPlan':
      return { ...state, planId: action.planId };
    case 'setBillingPeriod':
      return { ...state, isMonth: action.isMonth };
    case 'toggleAddon':
      return {
        ...state,
        addonSelections: { ...state.addonSelections, [action.addonId]: action.selected },
      };
    case 'confirm':
      // Mirrors the source's StepFour.confirm(): the summary is replaced by
      // a thank-you view, so the underlying form resets behind it.
      return { ...initialState, step: 4, submitted: true };
    default:
      return state;
  }
}

export function usePurchaseForm() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setStep = useCallback((step: number) => dispatch({ type: 'setStep', step }), []);
  const setPersonalInfo = useCallback(
    (personalInfo: PersonalInfo) => dispatch({ type: 'setPersonalInfo', personalInfo }),
    [],
  );
  const selectPlan = useCallback((planId: PlanId) => dispatch({ type: 'selectPlan', planId }), []);
  const setBillingPeriod = useCallback(
    (isMonth: boolean) => dispatch({ type: 'setBillingPeriod', isMonth }),
    [],
  );
  const toggleAddon = useCallback(
    (addonId: AddonId, selected: boolean) => dispatch({ type: 'toggleAddon', addonId, selected }),
    [],
  );
  const confirm = useCallback(() => dispatch({ type: 'confirm' }), []);

  return { state, setStep, setPersonalInfo, selectPlan, setBillingPeriod, toggleAddon, confirm };
}

export type PurchaseFormController = ReturnType<typeof usePurchaseForm>;
