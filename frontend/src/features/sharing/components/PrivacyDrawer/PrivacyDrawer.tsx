import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ActionRow,
  Alert,
  ArchiveDrawer,
  Button,
  Checkbox,
  Divider,
  Heading,
  Text,
} from '@/design-system';
import { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import type { GrantManager } from '@/features/sharing/types/api';
import { ConfirmAction } from '@/features/sharing/components/PrivacyDrawer/ConfirmAction';
import { GrantControls } from '@/features/sharing/components/PrivacyDrawer/GrantControls';

type Controls = {
  close: () => void;
  tea?: string;
  manage?: GrantManager;
  onExit?: (value?: boolean) => Promise<boolean>;
  draft: 'empty' | 'available' | 'pending' | 'unavailable';
  clear: () => Promise<void>;
  copy: (url: string) => Promise<void>;
};

const stack = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--tt-space-16)',
  textAlign: 'left',
  overflowWrap: 'anywhere',
} as const;

function useDraftPreference(onExit: Controls['onExit'], setBusy: (busy: boolean) => void) {
  const [forget, setForget] = useState<boolean>();
  const [draftError, failDraft] = useState(false);
  const [readOnOpen] = useState(() => onExit);

  useEffect(() => {
    let live = true;

    if (readOnOpen) {
      readOnOpen()
        .then((value) => live && setForget(value))
        .catch(() => live && failDraft(true));
    }

    return () => {
      live = false;
    };
  }, [readOnOpen]);

  async function updateDraft(action: () => Promise<void>) {
    setBusy(true);
    failDraft(false);
    try {
      await action();
    } catch {
      failDraft(true);
    } finally {
      setBusy(false);
    }
  }

  const togglePreference = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!onExit) return;

    const checked = event.target.checked;
    void updateDraft(async () => setForget(await onExit(checked)));
  };

  const retryPreference = () =>
    updateDraft(async () => {
      if (onExit) setForget(await onExit());
    });

  return { forget, draftError, updateDraft, togglePreference, retryPreference };
}

export function PrivacyDrawer({ close, tea, manage, onExit, draft, clear, copy }: Controls) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const link = useGrant({ manage, copy, busy, setBusy });
  const { forget, draftError, updateDraft, togglePreference, retryPreference } = useDraftPreference(
    onExit,
    setBusy,
  );
  const [confirm, ask] = useState<{ action: 'revoke' | 'clear'; run: () => Promise<void> }>();
  const revoke = useRef<HTMLButtonElement>(null);
  const remove = useRef<HTMLButtonElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const local = useRef<HTMLHeadingElement>(null);

  function focus(action: 'clear' | 'revoke') {
    requestAnimationFrame(() => {
      const target =
        action === 'clear'
          ? (remove.current ?? local.current)
          : (revoke.current ?? primary.current);
      target?.focus();
    });
  }

  const requestRevoke = () => ask({ action: 'revoke', run: () => link.change('revoke') });

  const sharing = manage && (
    <>
      <Text tone="muted">{t('ui.share')}</Text>
      <section style={stack}>
        <Heading level={3} size="card">
          {tea}
        </Heading>
        <GrantControls
          link={link}
          busy={busy}
          primary={primary}
          revoke={revoke}
          onRevoke={requestRevoke}
        />
      </section>
      <Divider />
    </>
  );

  const finishAction = () => {
    if (!confirm) return;

    ask(undefined);
    focus(confirm.action);
  };

  const requestClear = () => ask({ action: 'clear', run: () => updateDraft(clear) });

  return (
    <ArchiveDrawer
      open
      title={t(manage ? 'ui.privacy' : 'ui.localDrafts')}
      closeLabel={t('ui.close')}
      onClose={close}
    >
      {confirm ? (
        <div style={stack}>
          <ConfirmAction
            action={confirm.action}
            tea={tea}
            busy={busy}
            run={confirm.run}
            finish={finishAction}
          />
        </div>
      ) : (
        <div style={stack}>
          {sharing}
          {manage && <Text tone="muted">{t('ui.localDrafts')}</Text>}
          <section style={stack}>
            <Heading ref={local} tabIndex={-1} level={3} size="card">
              {t(
                draft === 'empty'
                  ? 'ui.noDraft'
                  : draft === 'unavailable'
                    ? 'ui.draftError'
                    : 'ui.draftAvailable',
              )}
            </Heading>
            <Text tone="muted">{t('ui.draftPrivacy')}</Text>
            {draft === 'pending' && <Text role="status">{t('ui.pendingRetained')}</Text>}
            {onExit && (
              <label>
                <Checkbox
                  disabled={busy || forget === undefined}
                  checked={forget ?? false}
                  onChange={togglePreference}
                />{' '}
                {t('ui.clearOnExit')}
              </label>
            )}
            {draft === 'available' && (
              <ActionRow>
                <Button ref={remove} disabled={busy} onClick={requestClear}>
                  {t('ui.clearDraft')}
                </Button>
              </ActionRow>
            )}
            {(draftError || draft === 'unavailable') && (
              <Alert>
                {t('ui.draftPrivacyError')}{' '}
                <Button onClick={draft === 'unavailable' ? close : retryPreference}>
                  {t(draft === 'unavailable' ? 'ui.close' : 'ui.retry')}
                </Button>
              </Alert>
            )}
          </section>
        </div>
      )}
    </ArchiveDrawer>
  );
}
