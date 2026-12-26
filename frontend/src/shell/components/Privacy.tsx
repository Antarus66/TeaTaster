import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';
import { preference, useDraft } from '@/features/tasting';
import { manageGrant, PrivacyDrawer } from '@/features/sharing';
import { useSession } from '@/features/account';

export default function Privacy({ id, tea }: { id?: number; tea?: string }) {
  const { t } = useTranslation();
  const { user } = useSession();
  const { draft, ready, clear } = useDraft();
  const [open, show] = useState(false);

  const openPrivacy = () => show(true);

  const closePrivacy = () => show(false);

  const savePreference = user ? (value?: boolean) => preference(user.id, value) : undefined;

  const clearDraft = async () => {
    if (!draft || !clear) throw Error();

    await clear(draft);
  };

  const copyLink = (url: string) => navigator.clipboard.writeText(url);

  return (
    <>
      <Button variant="quiet" onClick={openPrivacy}>
        {t(id ? 'ui.privacy' : 'ui.localDrafts')}
      </Button>
      {open && (
        <PrivacyDrawer
          close={closePrivacy}
          tea={tea}
          manage={id ? manageGrant(id) : undefined}
          draft={
            !ready ? 'unavailable' : draft?.pending ? 'pending' : draft ? 'available' : 'empty'
          }
          onExit={savePreference}
          clear={clearDraft}
          copy={copyLink}
        />
      )}
    </>
  );
}
