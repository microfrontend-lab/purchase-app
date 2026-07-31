import { http } from './http/client';
import type { Plan } from '@/types/plan';
import type { Addon } from '@/types/addon';

export const purchaseService = {
  listPlans: () => http.get<Plan[]>('/plans'),
  listAddons: () => http.get<Addon[]>('/addons'),
} as const;
