import { useTranslation } from 'react-i18next';

import { ActionRow, Button, Text } from '@/design-system';

type Props = {
  action: 'clear' | 'revoke';
  tea?: string;
  busy: boolean;
  run: () => Promise<void>;
  finish: () => void;
};

export function ConfirmAction({ action, tea, busy, run, finish }: Props) {
  const { t } = useTranslation();
  const clearing = action === 'clear';
  const confirm = async () => {
    await run();
    finish();
  };

  return (
    <>
      <Text>{t(clearing ? 'ui.confirmClear' : 'ui.confirmRevoke', { tea })}</Text>
      <ActionRow>
        <Button autoFocus disabled={busy} onClick={finish}>
          {t('ui.cancel')}
        </Button>
        <Button variant="primary" busy={busy} onClick={confirm}>
          {t(clearing ? 'ui.deleteDraft' : 'ui.stopSharing')}
        </Button>
      </ActionRow>
    </>
  );
}
