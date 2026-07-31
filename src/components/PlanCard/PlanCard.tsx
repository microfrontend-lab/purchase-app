import clsx from 'clsx';
import { PlanIcon } from '@/components/icons';
import { calcPrice } from '@/utils/calcPrice';
import type { Plan } from '@/types/plan';
import styles from './PlanCard.module.css';

export interface PlanCardProps {
  plan: Plan;
  selected: boolean;
  isMonth: boolean;
  onSelect: () => void;
}

export function PlanCard({ plan, selected, isMonth, onSelect }: PlanCardProps) {
  const price = calcPrice(plan.monthPrice, plan.yearPrice, isMonth);

  return (
    <label className={clsx(styles.container, selected && styles.selected)}>
      <input
        type="radio"
        name="plan"
        value={plan.id}
        checked={selected}
        onChange={onSelect}
        className={styles.input}
      />
      <PlanIcon icon={plan.icon} />
      <span className={styles.details}>
        <span className={styles.title}>{plan.title}</span>
        <span className={styles.price}>{price}</span>
      </span>
    </label>
  );
}
