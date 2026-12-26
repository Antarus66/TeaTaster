import type { ResponseObserver } from '@/shared/http';
import { getState, patchState } from '@/features/review/services/resources/requests';
import type {
  SetStateId,
  SetStateResponse,
  StateBody,
  StateId,
  StateResponse,
  StateTag,
} from '@/features/review/types/resources';

function requireState(value: StateBody | StateResponse) {
  if (Object.keys(value).length !== 1 || (value.state !== 'active' && value.state !== 'trashed')) {
    throw Error('Expected a tasting state');
  }
}

export async function readState(
  id: StateId,
  onResponse?: ResponseObserver,
): Promise<StateResponse> {
  const result = await getState(id, onResponse);
  requireState(result);
  return result;
}

export async function setState(
  id: SetStateId,
  body: StateBody,
  ifMatch: StateTag,
  onResponse?: ResponseObserver,
): Promise<SetStateResponse> {
  requireState(body);
  const target = body.state;
  const result = await patchState(id, { state: target }, ifMatch, onResponse);
  requireState(result);

  if (result.state !== target) throw Error('Unexpected tasting state');

  return result;
}
