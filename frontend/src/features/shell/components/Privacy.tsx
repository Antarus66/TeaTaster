import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';
import { manageGrant, PrivacyDrawer } from '@/features/sharing';
import { useLocalDrafts } from '@/features/shell/hooks/useLocalDrafts';

export default function Privacy({ id, tea }: { id?: number; tea?: string }) {
  const { t } = useTranslation();
  const drafts = useLocalDrafts();
  const [open, show] = useState(false);

  const openPrivacy = () => show(true);

  const closePrivacy = () => show(false);

  const copyLink = (url: string) => navigator.clipboard.writeText(url);

  return (
    <>
      <Button variant="quiet" onClick={openPrivacy}>
        {t(id ? 'ui.privacy' : 'ui.localDrafts')}
      </Button>
      {open && (
        <PrivacyDrawer
          key={drafts.owner}
          close={closePrivacy}
          tea={tea}
          manage={id ? manageGrant(id) : undefined}
          drafts={drafts}
          copy={copyLink}
        />
      )}
    </>
  );
}
