import { api, strongETag, type ResponseObserver } from '@/shared/http';
import type {
  SharingChange,
  SharingId,
  SharingResponse,
  SharingTag,
  UpdateSharingId,
  UpdateSharingResponse,
} from '@/features/sharing/types/resources';

function sharingPath(id: SharingId) {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Expected a tasting ID');

  return 'tastings/' + id + '/sharing/';
}

function tagged(onResponse?: ResponseObserver): ResponseObserver {
  return (response) => {
    if (response.status === 200) strongETag(response.headers.get('ETag'));

    onResponse?.(response);
  };
}

function getSharing(id: SharingId, observe?: ResponseObserver): Promise<SharingResponse> {
  return api<SharingResponse>(sharingPath(id), undefined, 'GET', {
    version: 'v2',
    onResponse: tagged(observe),
  });
}

function patchSharing(
  id: UpdateSharingId,
  body: SharingChange,
  ifMatch: SharingTag,
  observe?: ResponseObserver,
): Promise<UpdateSharingResponse> {
  return api<UpdateSharingResponse>(sharingPath(id), body, 'PATCH', {
    version: 'v2',
    ifMatch: strongETag(ifMatch),
    onResponse: tagged(observe),
  });
}

function requireGrant({ enabled, include_notes, path }: SharingResponse) {
  if (enabled === false && path === null && include_notes === false) return;

  if (
    enabled !== true ||
    typeof include_notes !== 'boolean' ||
    typeof path !== 'string' ||
    !/^\/share\/[a-zA-Z0-9_-]+$/.test(path)
  ) {
    throw Error('Invalid sharing state');
  }
}

function singleChange(body: SharingChange): SharingChange {
  const keys = Object.keys(body);

  if (keys.length === 1) {
    if (keys[0] === 'enabled' && typeof body.enabled === 'boolean') {
      return { enabled: body.enabled };
    }

    if (keys[0] === 'include_notes' && typeof body.include_notes === 'boolean') {
      return { include_notes: body.include_notes };
    }
  }

  throw Error('Expected one sharing decision');
}

export async function readSharing(
  id: SharingId,
  onResponse?: ResponseObserver,
): Promise<SharingResponse> {
  const result = await getSharing(id, onResponse);
  requireGrant(result);
  return result;
}

export async function updateSharing(
  id: UpdateSharingId,
  body: SharingChange,
  ifMatch: SharingTag,
  onResponse?: ResponseObserver,
): Promise<UpdateSharingResponse> {
  const change = singleChange(body);
  const result = await patchSharing(id, change, ifMatch, onResponse);
  requireGrant(result);

  if (change.enabled !== undefined) {
    if (result.enabled !== change.enabled) throw Error('Unexpected sharing state');
  } else if (!result.enabled || result.include_notes !== change.include_notes) {
    throw Error('Unexpected note consent');
  }

  return result;
}
