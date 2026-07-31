import { ThankYouIcon } from '@/components/icons';
import { Text } from '@/components/ui';
import styles from './ConfirmationStep.module.css';

export function ConfirmationStep() {
  return (
    <div className={styles.container}>
      <ThankYouIcon />
      <Text as="h1" size="xl">
        Thank you!
      </Text>
      <Text as="p" muted className={styles.body}>
        Thanks for confirming your subscription! We hope you have fun using our platform. If you
        ever need support, please feel free to email us at support@loremgaming.com.
      </Text>
    </div>
  );
}
