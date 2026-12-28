import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ArchiveDrawer, Divider, Heading, Text } from '@/design-system';
import {
  DraftControls,
  type LocalDraftProps,
} from '@/features/sharing/components/DraftControls/DraftControls';
import { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import type { GrantManager } from '@/features/sharing/types/api';
import { ConfirmAction } from '@/features/sharing/components/PrivacyDrawer/ConfirmAction';
import { GrantControls } from '@/features/sharing/components/PrivacyDrawer/GrantControls';

type Controls = {
  close: () => void;
  tea?: string;
  manage?: GrantManager;
  drafts: LocalDraftProps;
  copy: (url: string) => Promise<void>;
};

const stack = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--tt-space-16)',
  textAlign: 'left',
  overflowWrap: 'anywhere',
} as const;

export function PrivacyDrawer({ close, tea, manage, drafts, copy }: Controls) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const link = useGrant({ manage, copy, busy, setBusy });
  const [confirm, ask] = useState(false);
  const revoke = useRef<HTMLButtonElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  const requestRevoke = () => ask(true);

  const stopSharing = () => link.change('revoke');

  const finishAction = () => {
    ask(false);
    requestAnimationFrame(() => (revoke.current ?? primary.current)?.focus());
  };

  return (
    <ArchiveDrawer
      open
      title={t(manage ? 'ui.privacy' : 'ui.localDrafts')}
      closeLabel={t('ui.close')}
      onClose={close}
    >
      <div style={stack}>
        {confirm ? (
          <ConfirmAction
            action="revoke"
            tea={tea}
            busy={busy}
            run={stopSharing}
            finish={finishAction}
          />
        ) : (
          <>
            {manage && (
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
                    onRevoke={requestRevoke}
                  />
                </section>
                <Divider />
                <Text tone="muted">{t('ui.localDrafts')}</Text>
              </>
            )}
            <DraftControls {...drafts} activity={{ busy, setBusy }} />
          </>
        )}
      </div>
    </ArchiveDrawer>
  );
}
