import type {
  RestoreBodyV2,
  RestoreIdV2,
  RestoreResponseV2,
  RestoreTagV2,
  StateIdV2,
  StateResponseV2,
} from '@/features/history/types/resources';
import { api, strongETag, type ResponseObserver } from '@/shared/http';

function statePath(id: StateIdV2 | RestoreIdV2) {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Invalid tasting ID');

  return 'tastings/' + id + '/state/';
}

function observeState(onResponse?: ResponseObserver): ResponseObserver {
  return (metadata) => {
    if (metadata.status === 200) strongETag(metadata.headers.get('ETag'));

    onResponse?.(metadata);
  };
}

export async function readStateV2(
  id: StateIdV2,
  onResponse?: ResponseObserver,
): Promise<StateResponseV2> {
  return api<StateResponseV2>(statePath(id), undefined, 'GET', {
    version: 'v2',
    onResponse: observeState(onResponse),
  });
}

export async function restoreTastingV2(
  id: RestoreIdV2,
  ifMatch: RestoreTagV2,
  onResponse?: ResponseObserver,
): Promise<RestoreResponseV2> {
  const body: RestoreBodyV2 = { state: 'active' };
  const restored = await api<RestoreResponseV2>(statePath(id), body, 'PATCH', {
    version: 'v2',
    ifMatch: strongETag(ifMatch),
    onResponse: observeState(onResponse),
  });

  if (restored.state !== body.state) throw Error('Unexpected restore state');

  return restored;
}
