import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Checkbox, Heading, Text } from '@/design-system';
import { ConfirmAction } from '@/features/sharing/components/PrivacyDrawer/ConfirmAction';

import styles from '@/features/sharing/components/DraftControls/DraftControls.module.css';

export type LocalDraftProps = {
  owner: string;
  draft: 'loading' | 'unavailable' | 'available' | 'pending' | 'empty';
  revision?: string;
  onExit?: (value?: boolean) => Promise<boolean>;
  clear: () => Promise<void>;
  retry: () => void;
};

type Props = LocalDraftProps & {
  activity?: { busy: boolean; setBusy: (busy: boolean) => void };
};

export function DraftControls(props: Props) {
  const { t } = useTranslation();

  if (props.draft === 'loading') return <Text role="status">{t('ui.loading')}</Text>;

  if (props.draft === 'unavailable') {
    return (
      <Alert>
        {t('ui.draftError')} <Button onClick={props.retry}>{t('ui.retry')}</Button>
      </Alert>
    );
  }

  return <OwnerControls key={props.owner} {...props} />;
}

function usePreference(onExit: Props['onExit'], setBusy: (busy: boolean) => void) {
  const [readOnOpen] = useState(() => onExit);
  const [forget, setForget] = useState<boolean>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    readOnOpen?.()
      .then((value) => active && setForget(value))
      .catch(() => active && setFailed(true));

    return () => {
      active = false;
    };
  }, [readOnOpen]);

  async function update(value?: boolean) {
    if (!onExit) return;

    setBusy(true);
    try {
      setForget(await onExit(value));
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const toggle = (event: ChangeEvent<HTMLInputElement>) => update(event.currentTarget.checked);

  const retry = () => update();

  return { forget, failed, toggle, retry };
}

function OwnerControls({ draft, revision, onExit, clear, activity }: Props) {
  const { t } = useTranslation();
  const [working, setWorking] = useState(false);
  const busy = activity?.busy ?? working;
  const setBusy = activity?.setBusy ?? setWorking;
  const preference = usePreference(onExit, setBusy);
  const summary = useRef<HTMLParagraphElement>(null);
  const label = t(draft === 'empty' ? 'ui.noDraft' : 'ui.draftAvailable');
  const focusStatus = () => summary.current?.focus();

  return (
    <div className={activity ? styles.drawer : styles.controls}>
      {activity ? (
        <Heading ref={summary} level={3} size="card" tabIndex={-1}>
          {label}
        </Heading>
      ) : (
        <p role="status" tabIndex={-1} ref={summary}>
          {label}
        </p>
      )}
      <Text tone="muted">{t('ui.draftPrivacy')}</Text>
      {draft === 'pending' && <Text role="status">{t('ui.pendingRetained')}</Text>}
      {onExit && (
        <label className={styles.choice}>
          <Checkbox
            checked={preference.forget ?? false}
            disabled={busy || preference.forget === undefined}
            onChange={preference.toggle}
          />
          {t('ui.clearOnExit')}
        </label>
      )}
      {preference.failed && (
        <Alert>
          {t('ui.draftPrivacyError')}{' '}
          <Button disabled={busy} onClick={preference.retry}>
            {t('ui.retry')}
          </Button>
        </Alert>
      )}
      {draft === 'available' && (
        <Removal
          key={revision}
          clear={clear}
          busy={busy}
          setBusy={setBusy}
          focusStatus={focusStatus}
        />
      )}
    </div>
  );
}

type RemovalProps = {
  clear: () => Promise<void>;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  focusStatus: () => void;
};

// Each new draft revision remounts this control, invalidating any earlier confirmation.
function Removal({ clear, busy, setBusy, focusStatus }: RemovalProps) {
  const { t } = useTranslation();
  const [confirmation, ask] = useState(false);
  const [failed, setFailed] = useState(false);
  const remove = useRef<HTMLButtonElement>(null);
  const request = () => {
    setFailed(false);
    ask(true);
  };
  const finish = () => {
    ask(false);
    requestAnimationFrame(() => {
      if (remove.current) remove.current.focus();
      else focusStatus();
    });
  };
  const run = async () => {
    if (!confirmation || busy) return;

    setBusy(true);
    try {
      // Storage events can reload this same keyed revision into a new object.
      await clear();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  if (confirmation) {
    return <ConfirmAction action="clear" busy={busy} run={run} finish={finish} />;
  }

  return (
    <>
      {failed && <Alert>{t('ui.draftPrivacyError')}</Alert>}
      <Button ref={remove} disabled={busy} onClick={request}>
        {t(failed ? 'ui.retry' : 'ui.clearDraft')}
      </Button>
    </>
  );
}
