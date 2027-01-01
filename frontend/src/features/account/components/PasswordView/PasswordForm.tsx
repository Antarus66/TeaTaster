import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, FormField, Input, Text } from '@/design-system';

import styles from '@/features/account/components/PasswordView/PasswordView.module.css';

export type FormKind = 'sign-in' | 'sign-up' | 'request-reset' | 'set-password' | 'proof';
type Fields = { email: string; password: string };

export function PasswordForm({
  kind,
  email,
  busy,
  error,
  onSubmit,
}: {
  kind: FormKind;
  email?: string;
  busy?: boolean;
  error?: string;
  onSubmit: (fields: Fields) => void;
}) {
  const { t } = useTranslation(undefined, { keyPrefix: 'passwordAccount' });
  const id = useId();
  const [show, setShow] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [emptyPassword, setEmptyPassword] = useState(false);
  const asksEmail = kind !== 'set-password' && kind !== 'proof';
  const asksPassword = kind !== 'request-reset';
  const newPassword = kind === 'sign-up' || kind === 'set-password';
  const submitLabel = {
    'sign-in': 'signIn',
    'sign-up': 'create',
    'request-reset': 'sendReset',
    'set-password': 'savePassword',
    proof: 'confirmPassword',
  }[kind];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    const field = event.currentTarget.querySelector<HTMLInputElement>('[name="email"]');
    const secret = event.currentTarget.querySelector<HTMLInputElement>('[name="password"]');
    const invalidEmail = Boolean(field && !field.validity.valid);
    const missingPassword = Boolean(secret && !secret.value);
    setInvalid(invalidEmail);
    setEmptyPassword(missingPassword);

    if (invalidEmail) {
      field?.focus();
      return;
    }

    if (missingPassword) {
      secret?.focus();
      return;
    }

    onSubmit({ email: field?.value ?? '', password: secret?.value ?? '' });
  }

  const toggle = () => setShow((previous) => !previous);
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {error && <Alert>{t(error)}</Alert>}
      {asksEmail && (
        <FormField label={t('email')} error={invalid ? t('invalidEmail') : undefined}>
          <Input name="email" type="email" autoComplete="username" defaultValue={email} required />
        </FormField>
      )}
      {asksPassword && (
        <FormField
          label={t(kind === 'set-password' ? 'newPassword' : 'password')}
          error={emptyPassword ? t('missingPassword') : undefined}
          action={
            <Button
              className={styles.reveal}
              variant="quiet"
              onClick={toggle}
              aria-label={t(show ? 'hidePassword' : 'showPassword')}
            >
              {t(show ? 'hide' : 'show')}
            </Button>
          }
        >
          <Input
            name="password"
            type={show ? 'text' : 'password'}
            autoComplete={newPassword ? 'new-password' : 'current-password'}
            aria-describedby={newPassword ? id : undefined}
            required
          />
        </FormField>
      )}
      {newPassword && (
        <Text id={id} tone="muted">
          {t('passwordHint')}
        </Text>
      )}
      <Button type="submit" variant="primary" busy={busy}>
        {t(submitLabel)}
      </Button>
    </form>
  );
}
