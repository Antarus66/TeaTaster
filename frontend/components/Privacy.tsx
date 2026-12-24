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
  Input,
  Text,
} from '@/design-system';
import { preference } from '@/features/tasting';
import { useDraft } from '@/features/tasting';
import { api } from '@/shared/http';
import { useSession } from '@/features/account';

export type Grant = { path: string | null; revision: string; include_notes: boolean };
type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
type Controls = {
  close: () => void;
  tea?: string;
  manage?: (method: Method, revision?: string, include?: boolean) => Promise<Grant>;
  onExit?: (value?: boolean) => Promise<boolean>;
  draft: 'empty' | 'available' | 'pending' | 'unavailable';
  clear: () => Promise<void>;
  copy: (url: string) => Promise<void>;
};

export default function Privacy({ id, tea }: { id?: number; tea?: string }) {
  const { t } = useTranslation();
  const { user } = useSession();
  const { draft, ready, clear } = useDraft();
  const [open, show] = useState(false);
  return (
    <>
      <Button variant="quiet" onClick={() => show(true)}>
        {t(id ? 'ui.privacy' : 'ui.localDrafts')}
      </Button>
      {open && (
        <PrivacyDrawer
          close={() => show(false)}
          tea={tea}
          manage={
            id
              ? (method, revision, include) =>
                  api<Grant>(
                    'tastings/' + id + '/share/',
                    method === 'PATCH' ? { include_notes: include } : undefined,
                    method,
                    revision,
                  )
              : undefined
          }
          draft={
            !ready ? 'unavailable' : draft?.pending ? 'pending' : draft ? 'available' : 'empty'
          }
          onExit={user ? (value) => preference(user.id, value) : undefined}
          clear={async () => {
            if (!draft || !clear) throw Error();
            await clear(draft);
          }}
          copy={(url) => navigator.clipboard.writeText(url)}
        />
      )}
    </>
  );
}

const stack = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--tt-space-16)',
  textAlign: 'left',
  overflowWrap: 'anywhere',
} as const;

export function PrivacyDrawer({ close, tea, manage, onExit, draft, clear, copy }: Controls) {
  const { t } = useTranslation();
  const [grant, setGrant] = useState<Grant>();
  const [include, setInclude] = useState(false);
  const [forget, setForget] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [message, tell] = useState('');
  const [linkError, failLink] = useState(false);
  const [draftError, failDraft] = useState(false);
  const [confirm, ask] = useState<{ action: 'revoke' | 'clear'; run: () => Promise<void> }>();
  const revoke = useRef<HTMLButtonElement>(null);
  const remove = useRef<HTMLButtonElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const local = useRef<HTMLHeadingElement>(null);
  const url = grant?.path ? location.origin + grant.path : '';
  function receive(value: Grant) {
    setGrant(value);
    setInclude(value.include_notes);
    tell('');
  }
  useEffect(() => {
    let live = true;
    if (manage)
      manage('GET')
        .then((value) => live && receive(value))
        .catch(() => live && failLink(true));
    if (onExit)
      onExit()
        .then((value) => live && setForget(value))
        .catch(() => live && failDraft(true));
    return () => {
      live = false;
    };
    // Read once per opening. The owner and tasting are keyed by the route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function change(method: Method, notes?: boolean) {
    if (!manage || busy) return;
    setBusy(true);
    failLink(false);
    tell('');
    try {
      let result = await manage(method, grant?.revision, notes);
      // A new grant starts private to notes even if the second write fails.
      if (method === 'POST' && include) result = await manage('PATCH', result.revision, true);
      receive(result);
    } catch {
      setGrant(undefined);
      failLink(true);
    } finally {
      setBusy(false);
    }
  }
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
        {linkError ? (
          <Alert>
            {t('ui.privacyError')}{' '}
            <Button autoFocus onClick={() => change('GET')}>
              {t('ui.retry')}
            </Button>
          </Alert>
        ) : !grant ? (
          <Text role="status">{t('ui.loading')}</Text>
        ) : (
          <>
            <Text role="status">
              {t(
                !url ? 'ui.linkPrivate' : grant.include_notes ? 'ui.linkVisible' : 'ui.linkHidden',
              )}
            </Text>
            <Text tone="muted">{t('ui.shareNotice')}</Text>
            <label>
              <Checkbox
                checked={include}
                disabled={busy}
                onChange={(event) => {
                  if (url) void change('PATCH', event.target.checked);
                  else setInclude(event.target.checked);
                }}
              />{' '}
              {t('ui.includeNotes')}
            </label>
            {url && (
              <Input
                readOnly
                aria-label={t('ui.url')}
                value={url}
                onFocus={(event) => event.target.select()}
              />
            )}
            <ActionRow>
              {url ? (
                <>
                  <Button
                    ref={primary}
                    variant="primary"
                    disabled={busy}
                    onClick={async () => {
                      try {
                        await copy(url);
                        tell('ui.copied');
                      } catch {
                        tell('ui.manualCopy');
                      }
                    }}
                  >
                    {t('ui.copy')}
                  </Button>
                  <Button
                    ref={revoke}
                    variant="quiet"
                    disabled={busy}
                    onClick={() => ask({ action: 'revoke', run: () => change('DELETE') })}
                  >
                    {t('ui.revoke')}
                  </Button>
                </>
              ) : (
                <Button
                  ref={primary}
                  variant="primary"
                  disabled={busy}
                  onClick={() => change('POST')}
                >
                  {t('ui.getLink')}
                </Button>
              )}
            </ActionRow>
            {message && <Text role="status">{t(message)}</Text>}
          </>
        )}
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
