import { api, readList, type ResponseObserver } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { Draft } from '@/features/tasting/models/draft';
import type {
  ReceiptResponse,
  SaveBody,
  SelectionQuery,
  SessionResponse,
  TeaOption,
  TeaPageResponse,
  TeaTypesResponse,
} from '@/features/tasting/types/resources';

export function readSessionV2(onResponse?: ResponseObserver): Promise<SessionResponse> {
  return api<SessionResponse>('session/', undefined, 'GET', { version: 'v2', onResponse });
}

export function readTeaTypesV2(onResponse?: ResponseObserver): Promise<TeaTypesResponse> {
  return api<TeaTypesResponse>('tea-types/', undefined, 'GET', { version: 'v2', onResponse });
}

function requestPage(path: string, onResponse?: ResponseObserver): Promise<TeaPageResponse> {
  return api<TeaPageResponse>(path, undefined, 'GET', { version: 'v2', onResponse });
}

export async function readTeaOptionsV2(
  { cursor }: SelectionQuery = {},
  onResponse?: ResponseObserver,
): Promise<TeaPageResponse> {
  if (cursor === undefined) return requestPage('teas/', onResponse);

  if (typeof cursor !== 'string' || !cursor) throw Error('Invalid continuation');

  return requestPage('teas/?cursor=' + encodeURIComponent(cursor), onResponse);
}

export async function loadTeaOptionsV2(current: () => boolean) {
  const [teas, types] = await Promise.all([
    readList<TeaOption>(requestPage, 'teas/', current),
    readTeaTypesV2(),
  ]);

  if (teas.some((tea) => tea.archived_at !== null)) throw Error('Archived tea in selection');

  return { teas: teas.map(teaDetails), types };
}

function checkSelection(pending: SaveBody) {
  if ((pending.tea === undefined) === (pending.inline === undefined)) {
    throw Error('Expected exactly one tea source');
  }

  const selection = pending.tea ?? pending.inline?.type;

  if (!selection || !Number.isSafeInteger(selection) || selection < 1) {
    throw Error('Invalid tea selection');
  }

  if (!Number.isSafeInteger(pending.wheel) || pending.wheel < 1) throw Error('Invalid wheel ID');
}

export async function submitTastingV2(
  pending: SaveBody,
  onResponse?: ResponseObserver,
): Promise<ReceiptResponse> {
  checkSelection(pending);
  const draftId = pending.draft_id;
  const receipt = await api<ReceiptResponse>('tastings/', pending, 'POST', {
    version: 'v2',
    onResponse,
  });

  if (receipt.draft_id !== draftId || !Number.isSafeInteger(receipt.id) || receipt.id < 1) {
    throw Error('Unexpected receipt');
  }

  return receipt;
}

export async function savePendingTastingV2(
  draft: Pick<Draft, 'id' | 'owner' | 'pending'>,
  onResponse?: ResponseObserver,
): Promise<ReceiptResponse> {
  const { id, owner, pending } = draft;

  if (!pending || pending.draft_id !== id) throw Error('Unexpected pending draft');

  const payload: SaveBody = structuredClone(pending);
  const session = await readSessionV2();

  if (session.user?.id !== owner) throw Error('Sign in again to save');

  return submitTastingV2(payload, onResponse);
}
