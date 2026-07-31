import clsx from 'clsx';
import { calcPrice } from '@/utils/calcPrice';
import type { Addon } from '@/types/addon';
import styles from './AddonRow.module.css';

export interface AddonRowProps {
  addon: Addon;
  selected: boolean;
  isMonth: boolean;
  onToggle: (selected: boolean) => void;
}

export function AddonRow({ addon, selected, isMonth, onToggle }: AddonRowProps) {
  const price = calcPrice(addon.monthPrice, addon.yearPrice, isMonth, true);

  return (
    <label className={clsx(styles.container, selected && styles.selected)}>
      <span className={styles.leading}>
        <input
          type="checkbox"
          checked={selected}
          onChange={(event) => onToggle(event.target.checked)}
          className={styles.checkbox}
        />
        <span className={styles.text}>
          <span className={styles.header}>{addon.title}</span>
          <span className={styles.subheader}>{addon.subtitle}</span>
        </span>
      </span>
      <span className={styles.price}>{price}</span>
    </label>
  );
}
