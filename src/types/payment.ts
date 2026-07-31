import type { AddonId } from './addon';
import type { PlanId } from './plan';

export interface CreateCheckoutRequest {
  planId: PlanId;
  addonIds: AddonId[];
  isMonth: boolean;
  email?: string;
  name?: string;
  returnOrigin: string;
  returnPath: string;
}

export interface CheckoutLine {
  label: string;
  unitCents: number;
  qty: number;
}

export interface CreateCheckoutResponse {
  clientSecret: string;
  sessionId: string;
  totalCents: number;
  lines: CheckoutLine[];
}

export type CheckoutSessionStatus = 'open' | 'complete' | 'expired';
export type CheckoutPaymentStatus = 'paid' | 'unpaid' | 'no_payment_required';

export interface CheckoutStatus {
  status: CheckoutSessionStatus;
  paymentStatus: CheckoutPaymentStatus;
  amountTotal: number | null;
  email: string | null;
  planId: string | null;
}
