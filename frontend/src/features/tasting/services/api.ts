import { api, readList } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type {
  CurrentWheelResponse,
  CurrentWheelV2Response,
  PinnedWheelId,
  PinnedWheelResponse,
  PinnedWheelV2Id,
  PinnedWheelV2Response,
  ReceiptResponse,
  SaveBody,
  SessionResponse,
  TeaOption,
  TeaPageResponse,
  TeaTypesResponse,
} from '@/features/tasting/types/api';

export function readCurrentWheel(): Promise<CurrentWheelResponse> {
  return api<CurrentWheelResponse>('wheels/current/');
}

export function readPinnedWheel(
  request: typeof api,
  id: PinnedWheelId,
): Promise<PinnedWheelResponse> {
  return request<PinnedWheelResponse>('wheels/' + id + '/');
}

export function readCurrentWheelV2(): Promise<CurrentWheelV2Response> {
  return api<CurrentWheelV2Response>('wheels/current/', undefined, 'GET', { version: 'v2' });
}

export async function readPinnedWheelV2(
  request: typeof api,
  id: PinnedWheelV2Id,
): Promise<PinnedWheelV2Response> {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Invalid wheel ID');

  return request<PinnedWheelV2Response>('wheels/' + id + '/', undefined, 'GET', { version: 'v2' });
}

export function readSession(request: typeof api): Promise<SessionResponse> {
  return request<SessionResponse>('session/');
}

export function submitTasting(request: typeof api, pending: SaveBody): Promise<ReceiptResponse> {
  return request<ReceiptResponse>('tastings/', pending, 'POST', { version: 'v1' });
}

function readTeaTypes(request: typeof api): Promise<TeaTypesResponse> {
  return request<TeaTypesResponse>('tea-types/');
}

export async function loadTeaOptions(request: typeof api, current: () => boolean) {
  function readPage(path: string): Promise<TeaPageResponse> {
    return request<TeaPageResponse>(path);
  }

  const [teas, types] = await Promise.all([
    readList<TeaOption>(readPage, 'teas/', current),
    readTeaTypes(request),
  ]);

  return { teas: teas.map(teaDetails), types };
}
