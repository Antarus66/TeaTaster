import { api, strongETag, type ResponseObserver } from '@/shared/http';
import type {
  CorrectionBody,
  CorrectionId,
  CorrectionResponse,
  CorrectionTag,
  DetailId,
  DetailResponse,
  SetStateId,
  SetStateResponse,
  StateBody,
  StateId,
  StateResponse,
  StateTag,
} from '@/features/review/types/resources';

function tastingPath(id: DetailId) {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Expected a tasting ID');

  return 'tastings/' + id + '/';
}

function tagged(onResponse?: ResponseObserver): ResponseObserver {
  return (response) => {
    if (response.status === 200) strongETag(response.headers.get('ETag'));

    onResponse?.(response);
  };
}

export function getDetail(id: DetailId, observe?: ResponseObserver): Promise<DetailResponse> {
  return api<DetailResponse>(tastingPath(id), undefined, 'GET', {
    version: 'v2',
    onResponse: tagged(observe),
  });
}

export function patchDetail(
  id: CorrectionId,
  body: CorrectionBody,
  ifMatch: CorrectionTag,
  observe?: ResponseObserver,
): Promise<CorrectionResponse> {
  return api<CorrectionResponse>(tastingPath(id), body, 'PATCH', {
    version: 'v2',
    ifMatch: strongETag(ifMatch),
    onResponse: tagged(observe),
  });
}

export function getState(id: StateId, observe?: ResponseObserver): Promise<StateResponse> {
  return api<StateResponse>(tastingPath(id) + 'state/', undefined, 'GET', {
    version: 'v2',
    onResponse: tagged(observe),
  });
}

export function patchState(
  id: SetStateId,
  body: StateBody,
  ifMatch: StateTag,
  observe?: ResponseObserver,
): Promise<SetStateResponse> {
  return api<SetStateResponse>(tastingPath(id) + 'state/', body, 'PATCH', {
    version: 'v2',
    ifMatch: strongETag(ifMatch),
    onResponse: tagged(observe),
  });
}
