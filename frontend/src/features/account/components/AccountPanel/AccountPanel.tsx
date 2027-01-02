import { useId, useRef, type ReactNode } from 'react';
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
import { useAccountActions } from '@/features/account/hooks/useAccountActions';
import type { AccountAccess, AccountDetails } from '@/features/account/types/access';

import styles from '@/features/account/components/AccountPanel/AccountPanel.module.css';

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
    [
      t('memberAccount.method'),
      method === 'password'
        ? t('passwordAccount.signInMethod')
        : method || t('memberAccount.noMethod'),
    ],
    [t('memberAccount.accepted'), accepted],
  ];
  const fields = rows.map(([label, value]) => (
    <div key={label}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  ));

  return (
    <Panel className={styles.card}>
      <Heading size="card">{t('memberAccount.details')}</Heading>
      <dl>{fields}</dl>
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

function Actions({
  access,
  refresh,
  erased,
}: {
  access: AccountAccess;
  refresh: () => void;
  erased?: () => void;
}) {
  const { t } = useTranslation();
  const title = useId();
  const message = useId();
  const cancelButton = useRef<HTMLButtonElement>(null);

  function focusCancel() {
    const button = cancelButton.current;

    if (button && document.activeElement === button.closest('[role="dialog"]')) {
      button.focus();
    }
  }

  const { busy, progress, confirm, cancel, verifyExport, verifyDelete, exportData, erase } =
    useAccountActions(access, erased);

  return (
    <>
      <Panel className={styles.card}>
        <Heading size="card">{t('memberAccount.data')}</Heading>
        <p>{t('memberAccount.hint')}</p>
        {!access.exportData && (
          <p>{t(access.verifyExport ? 'memberAccount.proof' : 'memberAccount.unavailable')}</p>
        )}
        <div className={styles.row}>
          {(access.exportData || access.verifyExport) && (
            <Button
              onClick={access.exportData ? exportData : verifyExport}
              disabled={busy}
              busy={progress === 'downloading'}
            >
              {access.exportData ? t('memberAccount.export') : t('memberAccount.verifyExport')}
            </Button>
          )}
          {progress === 'exportFailed' && (
            <>
              <Alert>{t('memberAccount.exportFailed')}</Alert>
              <Button onClick={refresh}>{t('ui.retry')}</Button>
            </>
          )}
          {progress === 'verifying' && <span role="status">{t('ui.loading')}</span>}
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
          !access.staff &&
          (access.erase || access.verifyDelete) && (
            <Button
              onClick={access.erase ? confirm : verifyDelete}
              disabled={busy}
              busy={progress === 'busy'}
            >
              {access.erase ? (
                <Text tone="error">{t('memberAccount.delete')}</Text>
              ) : (
                t('memberAccount.verifyDelete')
              )}
            </Button>
          )
        )}
        {!access.staff && !access.erase && !access.verifyDelete && (
          <p>{t('memberAccount.unavailable')}</p>
        )}
        {progress === 'busy' && <span role="status">{t('memberAccount.busy')}</span>}
      </Panel>
      <Dialog
        open={progress === 'confirm'}
        onClose={cancel}
        aria-labelledby={title}
        aria-describedby={message}
        maxWidth="xs"
        slotProps={{ transition: { onEntered: focusCancel } }}
      >
        <div className={styles.sheet}>
          <Heading id={title} size="card">
            {t('memberAccount.delete')}
          </Heading>
          <p id={message}>{t('memberAccount.warning')}</p>
          <div className={styles.row}>
            <Button ref={cancelButton} autoFocus onClick={cancel}>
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
  action,
  membership,
}: {
  membership?: ReactNode;
  state: AccountState;
  refresh: () => void;
  erased?: () => void;
  action?: { label: 'registration.title' | 'settings.back' | 'ui.home'; run: () => void };
}) {
  const { t } = useTranslation();
  return (
    <div className={styles.frame}>
      {action && (
        <Button className={styles.back} variant="quiet" onClick={action.run}>
          {t(action.label)}
        </Button>
      )}
      <main className={styles.main}>
        <div className={styles.hero}>
          <Heading level={1} tabIndex={-1}>
            {t('memberAccount.title')}
          </Heading>
          <div>
            <Landscape scene="terraces" />
          </div>
        </div>
        {state.kind === 'ready' && (
          <>
            {membership}
            <Details {...state.access.details} />
            <Actions access={state.access} refresh={refresh} erased={erased} />
          </>
        )}
        {state.kind === 'loading' && <Panel role="status">{t('ui.loading')}</Panel>}
        {state.kind === 'deleted' && (
          <Panel className={styles.card}>
            <p role="status">{t('memberAccount.erased')}</p>
            <Link href="/">{t('notices.home')}</Link>
          </Panel>
        )}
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
