import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Dialog,
  Heading,
  Landscape,
  LegalFooter,
  Link,
  Panel,
  Text,
} from '@/design-system';
import { publicIdentity } from '@/shared/constants';
import { tastingDate } from '@/shared/i18n/format';
import { downloadAccount } from '@/features/account/services/downloadAccount';

import styles from '@/features/account/components/AccountPanel/AccountPanel.module.css';

export type AccountDetails = {
  name: string | null;
  email: string | null;
  method: string | null;
  receipt: { version: string; date: string } | null;
};

export type AccountAccess = {
  details: AccountDetails;
  exportData?: () => Promise<Blob>;
  erase?: () => Promise<void>;
  verify: () => void;
  staff: boolean;
};

export type AccountState =
  | { kind: 'loading' | 'deleted' }
  | { kind: 'failed'; retry: () => void }
  | { kind: 'ready'; access: AccountAccess };

function Details({ name, email, method, receipt }: AccountDetails) {
  const { t, i18n } = useTranslation();
  const accepted = receipt
    ? receipt.version + ' · ' + tastingDate(receipt.date, i18n.language)
    : t('memberAccount.noReceipt');
  const rows = [
    [t('memberAccount.name'), name || t('memberAccount.noName')],
    [t('memberAccount.email'), email || t('memberAccount.noEmail')],
    [t('memberAccount.method'), method || t('memberAccount.noMethod')],
    [t('memberAccount.accepted'), accepted],
  ];
  return (
    <Panel className={styles.card}>
      <Heading size="card">{t('memberAccount.details')}</Heading>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function Contact() {
  const { t } = useTranslation();
  return (
    <div className={styles.contact}>
      <details>
        <summary>{t('memberAccount.rights')}</summary>
        <p>{t('memberAccount.contact')}</p>
      </details>
      <Link href={'mailto:' + publicIdentity.privacyEmail}>{publicIdentity.privacyEmail}</Link>
    </div>
  );
}

type Progress =
  'idle' | 'confirm' | 'downloading' | 'done' | 'busy' | 'exportFailed' | 'deleteFailed';

function Actions({
  access,
  refresh,
  erased,
}: {
  access: AccountAccess;
  refresh: () => void;
  erased: () => void;
}) {
  const { t } = useTranslation();
  const title = useId();
  const message = useId();
  const [progress, set] = useState<Progress>('idle');
  const active = useRef(true);
  const pending = useRef(false);
  const busy = progress === 'busy' || progress === 'downloading';
  const cancel = () => set('idle');
  const confirm = () => set('confirm');
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  async function exportData() {
    if (pending.current || !access.exportData) return;

    pending.current = true;
    set('downloading');
    try {
      const file = await access.exportData();

      if (!active.current) return;

      downloadAccount(file);
      set('done');
    } catch {
      if (active.current) set('exportFailed');
    } finally {
      pending.current = false;
    }
  }

  async function erase() {
    if (progress !== 'confirm' || pending.current || !access.erase || access.staff) return;

    pending.current = true;
    set('busy');
    try {
      await access.erase();

      if (active.current) erased();
    } catch {
      if (active.current) set('deleteFailed');
    } finally {
      pending.current = false;
    }
  }

  return (
    <>
      <Panel className={styles.card}>
        <Heading size="card">{t('memberAccount.data')}</Heading>
        <p>{t('memberAccount.hint')}</p>
        {!access.exportData && <p>{t('memberAccount.proof')}</p>}
        <div className={styles.row}>
          <Button
            onClick={access.exportData ? exportData : access.verify}
            disabled={busy}
            busy={progress === 'downloading'}
          >
            {access.exportData ? t('memberAccount.export') : t('memberAccount.verify')}
          </Button>
          {progress === 'exportFailed' && <Alert>{t('memberAccount.exportFailed')}</Alert>}
          {progress === 'done' && <span role="status">{t('memberAccount.done')}</span>}
          {progress === 'downloading' && (
            <span role="status">{t('memberAccount.downloading')}</span>
          )}
        </div>
        <Contact />
      </Panel>
      <Panel className={styles.card}>
        <Heading size="card">{t('memberAccount.delete')}</Heading>
        <p>{t(access.staff ? 'memberAccount.staff' : 'memberAccount.warning')}</p>
        {progress === 'deleteFailed' ? (
          <div className={styles.row}>
            <Alert>{t('memberAccount.deleteFailed')}</Alert>
            <Button onClick={refresh}>{t('ui.retry')}</Button>
          </div>
        ) : (
          !access.staff && (
            <Button
              onClick={access.erase ? confirm : access.verify}
              disabled={busy}
              busy={progress === 'busy'}
            >
              {access.erase ? (
                <Text tone="error">{t('memberAccount.delete')}</Text>
              ) : (
                t('memberAccount.verify')
              )}
            </Button>
          )
        )}
        {progress === 'busy' && <span role="status">{t('memberAccount.busy')}</span>}
      </Panel>
      <Dialog
        open={progress === 'confirm'}
        onClose={cancel}
        aria-labelledby={title}
        aria-describedby={message}
        maxWidth="xs"
      >
        <div className={styles.sheet}>
          <Heading id={title} size="card">
            {t('memberAccount.delete')}
          </Heading>
          <p id={message}>{t('memberAccount.warning')}</p>
          <div className={styles.row}>
            <Button autoFocus onClick={cancel}>
              {t('ui.cancel')}
            </Button>
            <Button onClick={erase}>
              <Text tone="error">{t('memberAccount.confirm')}</Text>
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

export function AccountPanel({
  state,
  refresh,
  erased,
}: {
  state: AccountState;
  refresh: () => void;
  erased: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className={styles.frame}>
      <main className={styles.main}>
        <div className={styles.hero}>
          <Heading level={1}>{t('memberAccount.title')}</Heading>
          <div>
            <Landscape scene="terraces" />
          </div>
        </div>
        {state.kind === 'ready' && (
          <>
            <Details {...state.access.details} />
            <Actions access={state.access} refresh={refresh} erased={erased} />
          </>
        )}
        {state.kind === 'loading' && <Panel role="status">{t('ui.loading')}</Panel>}
        {state.kind === 'deleted' && <Panel role="status">{t('memberAccount.erased')}</Panel>}
        {state.kind === 'failed' && (
          <Panel className={styles.card}>
            <Alert>{t('memberAccount.loadFailed')}</Alert>
            <Button onClick={state.retry}>{t('ui.retry')}</Button>
            <Contact />
          </Panel>
        )}
      </main>
      <LegalFooter />
    </div>
  );
}
