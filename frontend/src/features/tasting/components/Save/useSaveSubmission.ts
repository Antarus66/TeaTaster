import { useEffect, useRef, useState } from 'react';

import { useRequestFullWheel } from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import { isInfusionNumber } from '@/shared/models/tasting';
import type { Draft } from '@/features/tasting/models/draft';
import { Failure, type api } from '@/shared/http';

import { useDraft } from '@/features/tasting/hooks/useDraft';
import { invalidMeasurement } from '@/features/tasting/models/measurements';
import { receiptRevision, saveTasting } from '@/features/tasting/services/saveTasting';

type Options = {
  request: typeof api;
  refresh: () => void;
  reveal?: () => void;
  retryTeaOptions: () => void;
};

// A rejection only unlocks the submitted revision. Edits from another tab win.
function releaseRejectedSave(current: Draft, submitted: Draft, revision: number) {
  const matches =
    current.owner === submitted.owner &&
    current.id === submitted.id &&
    current.revision === revision;

  return matches && current.pending ? { ...current, pending: undefined } : current;
}

export function useSaveSubmission({ request, refresh, reveal, retryTeaOptions }: Options) {
  const requestFullWheel = useRequestFullWheel();
  const { edit, acknowledge } = useDraft();
  const submitting = useRef(false);
  const [sending, setSending] = useState(false);
  const [missing, setMissingTea] = useState(false);
  const [error, setError] = useState('');
  const alert = useRef<HTMLDivElement>(null);
  const revealError = useRef(false);

  useEffect(() => {
    if (!error || !revealError.current) return;

    revealError.current = false;
    alert.current?.scrollIntoView?.({ block: 'nearest' });
  }, [error]);

  async function handleFailure(error: unknown, draft: Draft, pendingRevision: number) {
    requestFullWheel();
    revealError.current = true;

    if (error instanceof Failure && error.status === 400) {
      // Keep the rejection visible when the pending lock releases on a compact screen.
      reveal?.();
      await edit((current) => releaseRejectedSave(current, draft, pendingRevision));
      setError('ui.invalidData');
      retryTeaOptions();
    } else if (error instanceof Failure && error.status === 409) {
      setError('ui.conflict');
    } else if (error instanceof Failure && error.status === 403) {
      refresh();
    } else {
      setError('ui.uncertain');
    }
  }

  async function send(draft: Draft, creating: boolean) {
    if (!navigator.onLine) {
      setError('ui.offline');
      return;
    }

    if (!draft.pending) {
      if (!draft.tea && !creating) {
        setMissingTea(true);
        reveal?.();
        requestAnimationFrame(() => document.getElementById('tea-choice')?.focus());
        return;
      }

      const invalidGroup = invalidMeasurement(draft);

      if (invalidGroup !== undefined) {
        reveal?.();

        if (isInfusionNumber(invalidGroup)) await edit((d) => ({ ...d, current: invalidGroup }));

        requestAnimationFrame(() =>
          document.querySelector<HTMLInputElement>('.saveForm input:invalid')?.focus(),
        );
        setError('ui.invalidMeasurement');
        return;
      }
    }

    setSending(true);
    setError('');
    const pendingRevision = receiptRevision(draft);
    try {
      const result = await saveTasting(draft, { request, edit, acknowledge, refresh });

      if (result === 'changed') {
        requestFullWheel();
        reveal?.();
        revealError.current = true;
        setError('ui.changedBeforeSave');
        return;
      }
    } catch (error) {
      await handleFailure(error, draft, pendingRevision);
    } finally {
      setSending(false);
    }
  }

  function submit(draft: Draft, creating: boolean) {
    // Two submissions can arrive before React commits the disabled state.
    if (submitting.current || sending) return;

    submitting.current = true;
    void send(draft, creating).finally(() => {
      submitting.current = false;
    });
  }

  return {
    sending,
    missing,
    error,
    alert,
    submit,
    clearMissingTea: () => setMissingTea(false),
    reportInvalidData: () => setError('ui.invalidData'),
  };
}
