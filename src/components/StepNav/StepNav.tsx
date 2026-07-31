import styles from './StepNav.module.css';

export interface StepNavItem {
  index: number;
  title: string;
}

export interface StepNavProps {
  steps: StepNavItem[];
  activeStep: number;
  onSelect: (index: number) => void;
}

export function StepNav({ steps, activeStep, onSelect }: StepNavProps) {
  return (
    <nav className={styles.nav} aria-label="Purchase steps">
      {steps.map((step) => {
        const isActive = step.index === activeStep;
        return (
          <button
            key={step.index}
            type="button"
            className={styles.step}
            data-state={isActive ? 'active' : undefined}
            aria-current={isActive ? 'step' : undefined}
            onClick={() => onSelect(step.index)}
          >
            <span className={styles.circle}>{step.index}</span>
            <span className={styles.info}>
              <span className={styles.subtitle}>{`STEP ${step.index}`}</span>
              <span className={styles.title}>{step.title}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
