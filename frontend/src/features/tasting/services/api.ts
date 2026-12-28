import { api, readList } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import {
  currentWheel,
  pinnedWheel,
  discoverOptions,
} from '@/features/tasting/services/navigation/controls';
import type {
  CurrentWheelV2Response,
  PinnedWheelV2Id,
  PinnedWheelV2Response,
  ReceiptResponse,
  SaveBody,
  SessionResponse,
  TeaOption,
  TeaPageResponse,
  TeaTypesResponse,
} from '@/features/tasting/types/resources';

export function readCurrentWheel(request = api) {
  return request === api ? currentWheel().then(({ data }) => data) : readCurrentWheelV2(request);
}

export function readPinnedWheel(request: typeof api, id: PinnedWheelV2Id) {
  return request === api
    ? pinnedWheel(id).then(({ data }) => data)
    : readPinnedWheelV2(request, id);
}

export function readCurrentWheelV2(request = api): Promise<CurrentWheelV2Response> {
  return request<CurrentWheelV2Response>('wheels/current/', undefined, 'GET', { version: 'v2' });
}

export async function readPinnedWheelV2(
  request: typeof api,
  id: PinnedWheelV2Id,
): Promise<PinnedWheelV2Response> {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Invalid wheel ID');

  return request<PinnedWheelV2Response>('wheels/' + id + '/', undefined, 'GET', { version: 'v2' });
}

// Injected readers let offline previews operate without a browser session.
export function readSession(request: typeof api): Promise<SessionResponse> {
  return request<SessionResponse>('session/');
}

export function submitTasting(request: typeof api, pending: SaveBody): Promise<ReceiptResponse> {
  return request<ReceiptResponse>('tastings/', pending, 'POST', { version: 'v2' });
}

function readTeaTypes(request: typeof api): Promise<TeaTypesResponse> {
  return request<TeaTypesResponse>('tea-types/');
}

export async function loadTeaOptions(request: typeof api, current: () => boolean) {
  if (request === api) return discoverOptions(current);

  function readPage(path: string): Promise<TeaPageResponse> {
    return request<TeaPageResponse>(path);
  }

  const [teas, types] = await Promise.all([
    readList<TeaOption>(readPage, 'teas/', current),
    readTeaTypes(request),
  ]);

  return { teas: teas.map(teaDetails), types };
}
