import type { ReactNode } from 'react';
import { Button, Text } from '@/components/ui';
import styles from './WizardStep.module.css';

export interface WizardStepProps {
  header: string;
  subheader: string;
  children: ReactNode;
  onPrev: () => void;
  onNext: () => void;
  showPrev: boolean;
  nextButtonLabel?: string;
}

export function WizardStep({
  header,
  subheader,
  children,
  onPrev,
  onNext,
  showPrev,
  nextButtonLabel = 'Next Step',
}: WizardStepProps) {
  return (
    <div className={styles.main}>
      <div>
        <div className={styles.header}>
          <Text as="h1" size="xl">
            {header}
          </Text>
          <Text as="p" muted size="sm">
            {subheader}
          </Text>
        </div>
        <div className={styles.content}>{children}</div>
      </div>
      <div className={styles.navigation}>
        <button
          type="button"
          className={styles.prevButton}
          onClick={onPrev}
          data-hidden={!showPrev || undefined}
          aria-hidden={!showPrev || undefined}
          tabIndex={showPrev ? 0 : -1}
        >
          Go Back
        </button>
        <Button type="button" onClick={onNext}>
          {nextButtonLabel}
        </Button>
      </div>
    </div>
  );
}
