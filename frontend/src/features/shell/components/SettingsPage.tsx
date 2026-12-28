import { useSyncExternalStore } from 'react';
import { useRouter } from 'next/router';
import { useLocalDrafts } from '@/features/shell/hooks/useLocalDrafts';
import { useDraft } from '@/features/tasting';
import { Settings } from '@/features/shell/components/Settings/Settings';

function subscribe(refresh: () => void) {
  window.addEventListener('online', refresh);
  window.addEventListener('offline', refresh);
  return () => {
    window.removeEventListener('online', refresh);
    window.removeEventListener('offline', refresh);
  };
}

const connected = () => navigator.onLine;
const server = () => true;

export function SettingsPage({ closeOffline }: { closeOffline?: () => void }) {
  const router = useRouter();
  const drafts = useLocalDrafts();
  const { resume } = useDraft();
  const online = useSyncExternalStore(subscribe, connected, server);
  const fromHome = !!closeOffline && router.pathname === '/';
  const resumable = !fromHome && (drafts.draft === 'available' || drafts.draft === 'pending');
  const inPlace = fromHome || (resumable && router.pathname === '/new-degustation');

  const back = () => {
    if (inPlace && closeOffline) {
      closeOffline();
    } else if (resumable) {
      resume();
    } else {
      void router.push('/');
    }
  };

  return (
    <Settings drafts={drafts} back={back} fromHome={fromHome} disconnected={!inPlace && !online} />
  );
}
