import { useEffect, useRef, useState, type ReactNode } from 'react';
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

import styles from '@/design-system/styles/layout/navigation.module.css';
import Header from '@/features/shell/components/Header';
import { SettingsPage } from '@/features/shell/components/SettingsPage';
import { useDraft, WheelAccessScope } from '@/features/tasting';

function TastingShell({ children }: { children: ReactNode }) {
  const { user, failed } = useSession();
  const stylesEnabled = useFeatureFlag(FEATURE_FLAGS.TASTING_STYLES);
  // Reset the style on account changes without sharing an account identifier or remounting the form.
  const [owner, setOwner] = useState({ id: user?.id, generation: 0 });

  if (owner.id !== user?.id) setOwner({ id: user?.id, generation: owner.generation + 1 });

  const premiumEnabled = useFeatureFlag(FEATURE_FLAGS.PREMIUM_WHEELS);
  const granted = premiumEnabled && !failed && user?.premium_styles === true;
  const access = stylesEnabled ? { granted, generation: owner.generation } : undefined;
  return (
    <WheelAccessScope access={access}>
      <ProfileHeaderScope access={access}>
        <Surface variant="paper">{children}</Surface>
      </ProfileHeaderScope>
    </WheelAccessScope>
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
  const { user, failed, checking } = useSession();
  const destination = offlineSettings ? '/settings' : pathname;
  const previous = useRef(destination);
  const showSettings = () => setOfflineSettings(true);
  const closeSettings = () => setOfflineSettings(false);
  const returnToWork = () => {
    if (draft) resume();
    else void router.push('/');
  };

  // Only a new destination should take focus away from the closed menu's trigger.
  useEffect(() => {
    if (previous.current === destination) return;

    previous.current = destination;

    if (destination === '/account' || destination === '/settings') {
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    }
  }, [destination]);

  // The first offline visit cannot rely on the Settings route having been prefetched.
  useEffect(() => {
    if (!offlineSettings) return;

    events.on('routeChangeComplete', closeSettings);
    return () => events.off('routeChangeComplete', closeSettings);
  }, [events, offlineSettings]);

  const header = <Header onOfflineSettings={showSettings} offlineSettings={offlineSettings} />;
  const guestHome = destination === '/' && user === null && !failed && !checking;
  const content = (
    <>
      {guestHome ? <div className={styles.guestHeader}>{header}</div> : header}
      <RegistrationGate
        accountPage={destination === '/account'}
        settingsPage={destination === '/settings'}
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
