import { mockRequest } from './http/mockAdapter';
import type { Plan } from '@/types/plan';
import type { Addon } from '@/types/addon';

// Always mock: the plan/add-on catalog is fixed content with no live
// counterpart in this app (unlike checkout — see payment.service.ts).
// API_MODE only governs whether payment is real; it was never meant to flip
// this catalog to a backend that doesn't serve it.
export const purchaseService = {
  listPlans: () => mockRequest<Plan[]>('GET', '/plans'),
  listAddons: () => mockRequest<Addon[]>('GET', '/addons'),
} as const;
