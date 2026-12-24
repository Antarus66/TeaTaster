import { useSession, SignInOptions } from '@/features/account';
import { LiveWorkspace } from '@/features/tasting/components/LiveWorkspace/LiveWorkspace';
import { useState } from 'react';
export default function Workspace() {
  const { user, refresh } = useSession();
  const [initialDetails] = useState(() => {
    try {
      return typeof window === 'undefined' ? null : sessionStorage.getItem('tea.details');
    } catch {
      return null;
    }
  });
  return (
    <LiveWorkspace
      owner={user?.id}
      refresh={refresh}
      signIn={<SignInOptions />}
      initialDetails={initialDetails}
      remember={(id) => {
        try {
          if (id) sessionStorage.setItem('tea.details', id);
          else sessionStorage.removeItem('tea.details');
        } catch {
          // A reload will return to the selections pane.
        }
      }}
    />
  );
}
