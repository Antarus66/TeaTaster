import { useCallback, useState } from 'react';

import { SignInOptions, termsForSave, useSession, useTermsReview } from '@/features/account';
import { LiveWorkspace } from '@/features/tasting/components/LiveWorkspace/LiveWorkspace';

export default function Workspace() {
  const { user, refresh } = useSession();
  const { state, reopen } = useTermsReview();
  const beforeSave = useCallback(() => {
    const decision = termsForSave(state);

    if (decision === 'review') reopen();

    return decision;
  }, [state, reopen]);

  const [initialDetails] = useState(() => {
    try {
      return typeof window === 'undefined' ? null : sessionStorage.getItem('tea.details');
    } catch {
      return null;
    }
  });

  const rememberDraft = (id: string | null) => {
    try {
      if (id) {
        sessionStorage.setItem('tea.details', id);
      } else {
        sessionStorage.removeItem('tea.details');
      }
    } catch {
      // A reload will return to the selections pane.
    }
  };

  return (
    <LiveWorkspace
      owner={user?.id}
      beforeSave={beforeSave}
      refresh={refresh}
      signIn={<SignInOptions />}
      initialDetails={initialDetails}
      remember={rememberDraft}
    />
  );
}
