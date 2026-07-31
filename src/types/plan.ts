export interface Plan {
  id: 'arcade' | 'pro' | 'advanced';
  title: string;
  monthPrice: number;
  yearPrice: number;
  icon: 'arcade' | 'pro' | 'advanced';
}

export type PlanId = Plan['id'];
