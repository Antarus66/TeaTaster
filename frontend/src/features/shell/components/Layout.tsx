import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/router';

import {
  FEATURE_FLAGS,
  RegistrationGate,
  TermsReviewProvider,
  useFeatureFlag,
  useSession,
} from '@/features/account';
import { Surface } from '@/design-system';
import { ProfileHeaderScope } from '@/design-system/profile/header';

import Header from '@/features/shell/components/Header';
import { SettingsPage } from '@/features/shell/components/SettingsPage';
import { useDraft } from '@/features/tasting';

function TastingShell({ children }: { children: ReactNode }) {
  const { user, failed } = useSession();
  const stylesEnabled = useFeatureFlag(FEATURE_FLAGS.TASTING_STYLES);
  // Reset the style on account changes without sharing an account identifier or remounting the form.
  const [owner, setOwner] = useState({ id: user?.id, generation: 0 });

  if (owner.id !== user?.id) setOwner({ id: user?.id, generation: owner.generation + 1 });

  const granted = !failed && user?.premium_styles === true;
  const access = stylesEnabled ? { granted, generation: owner.generation } : undefined;
  return (
    <ProfileHeaderScope access={access}>
      <Surface variant="paper">{children}</Surface>
    </ProfileHeaderScope>
  );
}

export default function Layout({
  children,
  tasting = false,
}: {
  children?: ReactNode;
  tasting?: boolean;
}) {
  const router = useRouter();
  const { pathname, events } = router;
  const { draft, resume } = useDraft();
  const [offlineSettings, setOfflineSettings] = useState(false);
  const showSettings = () => setOfflineSettings(true);
  const closeSettings = () => setOfflineSettings(false);
  const returnToWork = () => {
    if (draft) resume();
    else void router.push('/');
  };

  // The first offline visit cannot rely on the Settings route having been prefetched.
  useEffect(() => {
    if (!offlineSettings) return;

    events.on('routeChangeComplete', closeSettings);
    return () => events.off('routeChangeComplete', closeSettings);
  }, [events, offlineSettings]);

  const content = (
    <>
      <Header onOfflineSettings={showSettings} offlineSettings={offlineSettings} />
      <RegistrationGate
        accountPage={pathname === '/account'}
        settingsPage={pathname === '/settings' || offlineSettings}
        onReturn={returnToWork}
      >
        {offlineSettings ? <SettingsPage closeOffline={closeSettings} /> : children}
      </RegistrationGate>
    </>
  );

  return (
    <TermsReviewProvider>
      {tasting ? <TastingShell>{content}</TastingShell> : content}
    </TermsReviewProvider>
  );
}
