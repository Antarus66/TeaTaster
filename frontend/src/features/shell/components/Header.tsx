import Link from 'next/link';
import { useRouter } from 'next/router';
import { ProfileHeaderSlot } from '@/design-system/profile/header';
import { useDraft } from '@/features/tasting';
import { Navigation } from '@/features/shell/components/Navigation';

type HeaderProps = { offlineSettings?: boolean; onOfflineSettings?: () => void };
export default function Header({ offlineSettings, onOfflineSettings }: HeaderProps) {
  const router = useRouter();
  const { ready, start } = useDraft();
  return (
    <Navigation
      pathname={offlineSettings ? '/settings' : router.pathname}
      link={Link}
      ready={ready}
      start={start}
      onOfflineSettings={onOfflineSettings}
    >
      <ProfileHeaderSlot />
    </Navigation>
  );
}
