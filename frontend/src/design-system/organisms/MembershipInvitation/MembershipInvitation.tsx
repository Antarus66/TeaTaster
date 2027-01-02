import type { ChangeEvent, FormEvent } from 'react';

import { Button } from '@/design-system/elements/actions/Button';
import { Heading } from '@/design-system/elements/content/Heading';
import { Text } from '@/design-system/elements/content/Text';
import { Input } from '@/design-system/elements/fields/Input';
import { Landscape } from '@/design-system/molecules/feedback/Landscape/Landscape';
import { FormField } from '@/design-system/molecules/forms/FormField';
import { Panel } from '@/design-system/templates/Panel';
import styles from '@/design-system/organisms/MembershipInvitation/MembershipInvitation.module.css';

export type InvitationCopy = {
  title: string;
  message: string;
  duration: string;
  account: string;
  signIn: string;
  accept: string;
  requestCode: string;
  code: string;
  verify: string;
  retry: string;
  accepted: string;
};

export type MembershipInvitationProps = {
  copy: InvitationCopy;
  plan: string;
  name?: string;
  phase: 'guest' | 'ready' | 'proof' | 'accepted';
  code: string;
  busy: boolean;
  error?: string;
  onSignIn: () => void;
  onAccept: () => void;
  onRequestCode: () => void;
  onCode: (value: string) => void;
};

export function MembershipInvitation(props: MembershipInvitationProps) {
  const { copy, plan, name, phase, busy, error, code } = props;
  const updateCode = (event: ChangeEvent<HTMLInputElement>) => props.onCode(event.target.value);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onAccept();
  };
  return (
    <Panel>
      <section className={styles.card}>
        <Landscape scene="terraces" feathered />
        <Heading level={2}>{phase === 'accepted' ? copy.accepted : copy.title}</Heading>
        <Text>{copy.message}</Text>
        <Text>
          <strong>
            {plan} · {copy.duration}
          </strong>
        </Text>
        {name && (
          <Text>
            {copy.account} {name}
          </Text>
        )}
        {error && (
          <Text tone="error" role="alert">
            {error}
          </Text>
        )}
        {phase === 'guest' && (
          <Button variant="primary" disabled={busy} onClick={props.onSignIn}>
            {copy.signIn}
          </Button>
        )}
        {phase === 'ready' && (
          <>
            <Button variant="primary" disabled={busy} onClick={props.onAccept}>
              {copy.accept}
            </Button>
            <Button variant="quiet" disabled={busy} onClick={props.onRequestCode}>
              {copy.requestCode}
            </Button>
          </>
        )}
        {phase === 'proof' && (
          <form className={styles.form} onSubmit={submit}>
            <FormField label={copy.code}>
              <Input
                value={code}
                onChange={updateCode}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
              />
            </FormField>
            <Button type="submit" variant="primary" disabled={busy}>
              {copy.verify}
            </Button>
          </form>
        )}
      </section>
    </Panel>
  );
}
