import { useRouter } from 'next/router';
import { useLocalDrafts } from '@/features/shell/hooks/useLocalDrafts';
import { useDraft } from '@/features/tasting';
import { Settings } from '@/features/shell/components/Settings/Settings';

export function SettingsPage({ closeOffline }: { closeOffline?: () => void }) {
  const router = useRouter();
  const drafts = useLocalDrafts();
  const { resume } = useDraft();

  const back = () => {
    if (closeOffline) {
      closeOffline();
    } else if (drafts.draft === 'available' || drafts.draft === 'pending') {
      resume();
    } else {
      void router.push('/');
    }
  };

  return (
    <Settings drafts={drafts} back={back} fromHome={!!closeOffline && router.pathname === '/'} />
  );
}
