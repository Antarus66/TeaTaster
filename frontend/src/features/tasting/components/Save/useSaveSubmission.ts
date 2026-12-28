import { useEffect, useRef, useState } from 'react';

import { useRequestFullWheel } from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import { isInfusionNumber } from '@/shared/models/tasting';
import type { Draft } from '@/features/tasting/models/draft';
import { Failure, type api } from '@/shared/http';

import { useDraft } from '@/features/tasting/hooks/useDraft';
import { invalidMeasurement } from '@/features/tasting/models/measurements';
import {
  receiptRevision,
  saveTasting,
  type BeforeSave,
} from '@/features/tasting/services/saveTasting';

type Options = {
  beforeSave?: BeforeSave;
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

export function useSaveSubmission({
  request,
  refresh,
  reveal,
  retryTeaOptions,
  beforeSave,
}: Options) {
  const requestFullWheel = useRequestFullWheel();
  const { edit, acknowledge } = useDraft();
  const submitting = useRef(false);
  const [sending, setSending] = useState(false);
  const [waitingFor, setWaitingFor] = useState<BeforeSave>();
  const [missing, setMissingTea] = useState(false);
  const [error, setError] = useState('');
  const alert = useRef<HTMLDivElement>(null);
  const revealError = useRef(false);

  useEffect(() => {
    if (!error || !revealError.current) return;

    revealError.current = false;
    alert.current?.scrollIntoView?.({ block: 'nearest' });
  }, [error]);

  function handleFailure(error: unknown) {
    requestFullWheel();
    revealError.current = true;

    if (error instanceof Failure && error.status === 409) {
      setError('ui.conflict');
    } else if (error instanceof Failure && error.status === 403) {
      refresh();
    } else {
      setError('ui.uncertain');
    }
  }

  async function restoreEditableDraft(draft: Draft, pendingRevision: number) {
    await edit((current) => releaseRejectedSave(current, draft, pendingRevision));
    retryTeaOptions();
  }

  async function send(draft: Draft, creating: boolean) {
    setWaitingFor(undefined);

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
      const result = await saveTasting(draft, { request, edit, acknowledge, refresh, beforeSave });

      if (result === 'saved' || result === 'review') return;

      if (result === 'waiting') {
        // A new decision clears the hint but must never replay the submission.
        setWaitingFor(() => beforeSave);
        return;
      }

      requestFullWheel();
      reveal?.();
      revealError.current = true;

      if (result === 'rejected') await restoreEditableDraft(draft, pendingRevision);

      setError(result === 'changed' ? 'ui.changedBeforeSave' : 'ui.invalidData');
    } catch (error) {
      handleFailure(error);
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
    waiting: !!waitingFor && waitingFor === beforeSave,
    missing,
    error,
    alert,
    submit,
    clearMissingTea: () => setMissingTea(false),
    reportInvalidData: () => setError('ui.invalidData'),
  };
}
