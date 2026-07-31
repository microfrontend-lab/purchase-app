import { ArcadeIcon } from './ArcadeIcon';
import { ProIcon } from './ProIcon';
import { AdvancedIcon } from './AdvancedIcon';
import type { Plan } from '@/types/plan';

export interface PlanIconProps {
  icon: Plan['icon'];
}

export function PlanIcon({ icon }: PlanIconProps) {
  switch (icon) {
    case 'arcade':
      return <ArcadeIcon />;
    case 'pro':
      return <ProIcon />;
    case 'advanced':
      return <AdvancedIcon />;
  }
}
