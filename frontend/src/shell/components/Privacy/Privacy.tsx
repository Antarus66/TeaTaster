import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/design-system';
import { preference } from '@/features/tasting';
import { useDraft } from '@/features/tasting';
import { manageGrant, PrivacyDrawer } from '@/features/sharing';
import { useSession } from '@/features/account';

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
          manage={id ? manageGrant(id) : undefined}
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
