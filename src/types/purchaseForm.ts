import type { PlanId } from './plan';
import type { AddonId } from './addon';

export type AddonSelections = Record<AddonId, boolean>;

export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
}

export interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
}

export interface PurchaseFormState {
  step: number;
  personalInfo: PersonalInfo;
  planId: PlanId | null;
  isMonth: boolean;
  addonSelections: AddonSelections;
  submitted: boolean;
}
