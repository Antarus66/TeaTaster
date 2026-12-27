import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import { ActionRow, Alert, Button, Checkbox, Input, Text } from '@/design-system';

import type { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';

type Props = {
  link: ReturnType<typeof useGrant>;
  busy: boolean;
  primary: RefObject<HTMLButtonElement | null>;
  revoke: RefObject<HTMLButtonElement | null>;
  onRevoke: () => void;
};

function GrantActions({ link, busy, primary, revoke, onRevoke }: Props) {
  const { t } = useTranslation();

  const createLink = () => link.change('issue');

  return (
    <ActionRow>
      {link.url ? (
        <>
          <Button ref={primary} variant="primary" disabled={busy} onClick={link.copyLink}>
            {t('ui.copy')}
          </Button>
          <Button ref={revoke} variant="quiet" disabled={busy} onClick={onRevoke}>
            {t('ui.revoke')}
          </Button>
        </>
      ) : (
        <Button ref={primary} variant="primary" disabled={busy} onClick={createLink}>
          {t('ui.getLink')}
        </Button>
      )}
    </ActionRow>
  );
}

export function GrantControls(props: Props) {
  const { t } = useTranslation();
  const { grant, url, include, change, changeNotes, message, linkError } = props.link;

  if (linkError) {
    const refreshLink = () => change('read');

    return (
      <Alert>
        {t('ui.privacyError')}{' '}
        <Button autoFocus onClick={refreshLink}>
          {t('ui.retry')}
        </Button>
      </Alert>
    );
  }

  if (!grant) return <Text role="status">{t('ui.loading')}</Text>;

  const status = !url ? 'ui.linkPrivate' : grant.include_notes ? 'ui.linkVisible' : 'ui.linkHidden';

  const toggleNotes = (event: React.ChangeEvent<HTMLInputElement>) =>
    changeNotes(event.target.checked);

  const selectLink = (event: React.FocusEvent<HTMLInputElement>) => event.target.select();

  return (
    <>
      <Text role="status">{t(status)}</Text>
      <Text tone="muted">{t('ui.shareNotice')}</Text>
      <label>
        <Checkbox checked={include} disabled={props.busy} onChange={toggleNotes} />{' '}
        {t('ui.includeNotes')}
      </label>
      {url && <Input readOnly aria-label={t('ui.url')} value={url} onFocus={selectLink} />}
      <GrantActions {...props} />
      {message && <Text role="status">{t(message)}</Text>}
    </>
  );
}
