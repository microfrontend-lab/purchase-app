import { useRef, useState } from 'react';
import { WizardStep } from '@/components/WizardStep';
import { TextField } from '@/components/PersonalInfoFields';
import type { PurchaseFormController } from '@/hooks/usePurchaseForm';
import type { FormErrors, PersonalInfo } from '@/types/purchaseForm';

export interface PersonalInfoStepProps {
  form: PurchaseFormController;
}

export function PersonalInfoStep({ form }: PersonalInfoStepProps) {
  const { state, setStep, setPersonalInfo } = form;
  const [draft, setDraft] = useState<PersonalInfo>(state.personalInfo);
  const [errors, setErrors] = useState<FormErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const handleNext = () => {
    const newErrors: FormErrors = {};
    if (nameRef.current && !nameRef.current.checkValidity()) {
      newErrors.name = nameRef.current.validationMessage;
    }
    if (emailRef.current && !emailRef.current.checkValidity()) {
      newErrors.email = emailRef.current.validationMessage;
    }
    if (phoneRef.current && !phoneRef.current.checkValidity()) {
      newErrors.phone = phoneRef.current.validationMessage;
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setPersonalInfo(draft);
      setStep(state.step + 1);
    }
  };

  return (
    <WizardStep
      header="Personal Info"
      subheader="Please provide your name, email address, and phone number."
      onNext={handleNext}
      onPrev={() => {}}
      showPrev={false}
    >
      <TextField
        ref={nameRef}
        label="Name"
        type="text"
        placeholder="e.g. Stephen King"
        value={draft.name}
        error={errors.name}
        onChange={(name) => setDraft((prev) => ({ ...prev, name }))}
      />
      <TextField
        ref={emailRef}
        label="Email Address"
        type="email"
        placeholder="e.g. stephenking@lorem.com"
        value={draft.email}
        error={errors.email}
        onChange={(email) => setDraft((prev) => ({ ...prev, email }))}
      />
      <TextField
        ref={phoneRef}
        label="Phone Number"
        type="tel"
        placeholder="e.g. +1 234 567 890"
        value={draft.phone}
        error={errors.phone}
        onChange={(phone) => setDraft((prev) => ({ ...prev, phone }))}
      />
    </WizardStep>
  );
}
