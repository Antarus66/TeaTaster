import type { api } from '@/shared/http';
import { readSession, submitTasting } from '@/features/tasting/services/api';
import { submission, type Draft } from '@/features/tasting/models/draft';

type SaveOperations = {
  request: typeof api;
  edit: (change: (current: Draft) => Draft) => Promise<boolean>;
  acknowledge: (id: string, revision: number, result: number) => Promise<void>;
  refresh: () => void;
};

export function receiptRevision(draft: Draft) {
  return draft.revision + (draft.pending ? 0 : 1);
}

export async function saveTasting(
  draft: Draft,
  { request, edit, acknowledge, refresh }: SaveOperations,
) {
  const pendingRevision = receiptRevision(draft);
  const pending = draft.pending || submission(draft);

  if (!draft.pending) {
    // The wheel publishes picks after persistence. Never attach a payload
    // validated against an older render to a newer in-memory revision.
    let matched = false;
    const persisted = await edit((current) => {
      if (
        current.owner !== draft.owner ||
        current.id !== draft.id ||
        current.revision !== draft.revision
      ) {
        return current;
      }

      matched = true;
      return { ...current, pending };
    });

    if (!matched) return 'changed';

    if (!persisted) throw Error('Local write failed');
  }

  const session = await readSession(request);

  if (session.user?.id !== draft.owner) {
    refresh();
    throw Error('Sign in again to save');
  }

  const receipt = await submitTasting(request, pending);

  if (receipt.draft_id !== draft.id || !Number.isSafeInteger(receipt.id) || receipt.id < 1) {
    throw Error('Unexpected receipt');
  }

  await acknowledge(draft.id, pendingRevision, receipt.id);

  return 'saved';
}
