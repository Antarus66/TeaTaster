import { useTranslation } from 'react-i18next';

import { Landscape, PaperDialog } from '@/design-system';

import { SignInOptions } from '@/features/account/components/SignInOptions/SignInOptions';

export function SignInDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();

  return (
    <PaperDialog
      open={open}
      onClose={onClose}
      title={t('navbar.signin')}
      description={t('ui.signInHistory')}
      closeLabel={t('ui.close')}
      decoration={<Landscape scene="plum" />}
    >
      <SignInOptions includeEmail />
    </PaperDialog>
  );
}
