import clsx from 'clsx';
import styles from './ToggleSwitch.module.css';

export interface ToggleSwitchProps {
  leftLabel: string;
  rightLabel: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function ToggleSwitch({ leftLabel, rightLabel, checked, onChange }: ToggleSwitchProps) {
  return (
    <div className={styles.content}>
      <span className={clsx(styles.label, checked && styles.highlighted)}>{leftLabel}</span>
      <button
        type="button"
        role="switch"
        aria-checked={!checked}
        aria-label={`Switch between ${leftLabel} and ${rightLabel} billing`}
        className={styles.track}
        data-state={checked ? 'left' : 'right'}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.thumb} />
      </button>
      <span className={clsx(styles.label, !checked && styles.highlighted)}>{rightLabel}</span>
    </div>
  );
}
