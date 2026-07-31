import { useId } from 'react';
import type { Ref } from 'react';
import clsx from 'clsx';
import styles from './TextField.module.css';

export interface TextFieldProps {
  label: string;
  type: 'text' | 'email' | 'tel';
  placeholder: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  ref?: Ref<HTMLInputElement>;
}

export function TextField({ label, type, placeholder, value, error, onChange, ref }: TextFieldProps) {
  const inputId = useId();

  return (
    <div className={styles.container}>
      <div className={styles.labelRow}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
        {error && (
          <span className={styles.error} role="alert">
            {error}
          </span>
        )}
      </div>
      <input
        id={inputId}
        ref={ref}
        className={clsx(styles.input, error && styles.inputError)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        required
        placeholder={placeholder}
        aria-invalid={error !== undefined}
      />
    </div>
  );
}
