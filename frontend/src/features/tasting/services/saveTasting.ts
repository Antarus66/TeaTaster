import { api, Failure, validSubmission } from '@/shared/http';
import { readSession, submitTasting } from '@/features/tasting/services/api';
import { discoverOwner, saveFrom } from '@/features/tasting/services/navigation/controls';
import type { ReceiptResponse } from '@/features/tasting/types/resources';
import { submission, type Draft } from '@/features/tasting/models/draft';

export type BeforeSave = () => 'proceed' | 'review' | 'waiting';

type SaveOperations = {
  beforeSave?: BeforeSave;
  request: typeof api;
  edit: (change: (current: Draft) => Draft) => Promise<boolean>;
  acknowledge: (id: string, revision: number, result: number) => Promise<void>;
  refresh: () => void;
};

export function receiptRevision(draft: Draft) {
  return draft.revision + (draft.pending ? 0 : 1);
}

// Never attach a payload validated against an older render to a newer draft.
async function lockSubmission(
  draft: Draft,
  pending: NonNullable<Draft['pending']>,
  edit: SaveOperations['edit'],
) {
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

  if (matched && !persisted) throw Error('Local write failed');

  return matched;
}

function rejectedInput(error: unknown) {
  return (
    error instanceof Failure &&
    error.status === 400 &&
    error.problem?.type === 'urn:tea-taster:problem:invalid-input'
  );
}

export async function saveTasting(
  draft: Draft,
  { request, edit, acknowledge, refresh, beforeSave }: SaveOperations,
) {
  const { id, owner } = draft;
  const pendingRevision = receiptRevision(draft);
  const controlled = request === api;
  const original = draft.pending || submission(draft);
  const pending = controlled ? structuredClone(original) : original;

  if (pending.draft_id !== id) throw Error('Unexpected pending draft');

  // A locally invalid body has never been sent. Keep the form editable.
  if (!draft.pending && controlled && !validSubmission(pending)) return 'invalid';

  const decision = beforeSave?.() ?? 'proceed';

  if (decision !== 'proceed') return decision;

  if (!draft.pending && !(await lockSubmission(draft, original, edit))) return 'changed';

  // Bind the write to the same session that verified this pending owner.
  const from = controlled ? await discoverOwner() : undefined;
  const session = from ? from.data : await readSession(request);

  if (session.user?.id !== owner) {
    refresh();
    throw Error('Sign in again to save');
  }

  let receipt: ReceiptResponse;
  try {
    receipt = from ? (await saveFrom(from, pending)).data : await submitTasting(request, pending);
  } catch (error) {
    // Only the write's own invalid-input problem proves rejection. An
    // unrelated 400 during discovery cannot settle an earlier submission.
    if (rejectedInput(error)) return 'rejected';

    throw error;
  }

  if (receipt.draft_id !== id || !Number.isSafeInteger(receipt.id) || receipt.id < 1) {
    throw Error('Unexpected receipt');
  }

  await acknowledge(id, pendingRevision, receipt.id);

  return 'saved';
}
