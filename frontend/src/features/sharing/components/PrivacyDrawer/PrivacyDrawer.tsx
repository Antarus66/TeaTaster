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

import { useGrant, type ManageGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import { GrantControls } from '@/features/sharing/components/PrivacyDrawer/GrantControls';

type Controls = {
  close: () => void;
  tea?: string;
  manage?: ManageGrant;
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

export function PrivacyDrawer({ close, tea, manage, onExit, draft, clear, copy }: Controls) {
  const { t } = useTranslation();
  const [forget, setForget] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const link = useGrant({ manage, copy, busy, setBusy });
  const [draftError, failDraft] = useState(false);
  const [confirm, ask] = useState<{ action: 'revoke' | 'clear'; run: () => Promise<void> }>();
  const revoke = useRef<HTMLButtonElement>(null);
  const remove = useRef<HTMLButtonElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const local = useRef<HTMLHeadingElement>(null);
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

  function focus(action: 'clear' | 'revoke') {
    requestAnimationFrame(() => {
      const target =
        action === 'clear'
          ? (remove.current ?? local.current)
          : (revoke.current ?? primary.current);
      target?.focus();
    });
  }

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
          onRevoke={() => ask({ action: 'revoke', run: () => link.change('DELETE') })}
        />
      </section>
      <Divider />
    </>
  );
  const clearing = confirm?.action === 'clear';

  return (
    <ArchiveDrawer
      open
      title={t(manage ? 'ui.privacy' : 'ui.localDrafts')}
      closeLabel={t('ui.close')}
      onClose={close}
    >
      {confirm ? (
        <div style={stack}>
          <Text>{t(clearing ? 'ui.confirmClear' : 'ui.confirmRevoke', { tea })}</Text>
          <ActionRow>
            <Button
              autoFocus
              disabled={busy}
              onClick={() => {
                ask(undefined);
                focus(confirm.action);
              }}
            >
              {t('ui.cancel')}
            </Button>
            <Button
              variant="primary"
              busy={busy}
              onClick={async () => {
                await confirm.run();
                ask(undefined);
                focus(confirm.action);
              }}
            >
              {t(clearing ? 'ui.deleteDraft' : 'ui.stopSharing')}
            </Button>
          </ActionRow>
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
                  onChange={(event) => {
                    const checked = event.target.checked;
                    void updateDraft(async () => setForget(await onExit(checked)));
                  }}
                />{' '}
                {t('ui.clearOnExit')}
              </label>
            )}
            {draft === 'available' && (
              <ActionRow>
                <Button
                  ref={remove}
                  disabled={busy}
                  onClick={() => ask({ action: 'clear', run: () => updateDraft(clear) })}
                >
                  {t('ui.clearDraft')}
                </Button>
              </ActionRow>
            )}
            {(draftError || draft === 'unavailable') && (
              <Alert>
                {t('ui.draftPrivacyError')}{' '}
                <Button
                  onClick={
                    draft === 'unavailable'
                      ? close
                      : () =>
                          updateDraft(async () => {
                            if (onExit) setForget(await onExit());
                          })
                  }
                >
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
