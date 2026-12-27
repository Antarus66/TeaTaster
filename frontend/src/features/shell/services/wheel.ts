import { api, navigate, usingControls } from '@/shared/http';
import type {
  CurrentWheelEnvelope,
  CurrentWheelResponse,
  CurrentWheelV2Response,
} from '@/features/shell/types/api';

function followCurrent(): Promise<CurrentWheelEnvelope> {
  return navigate<CurrentWheelEnvelope>('v2_current_wheel', { relation: 'current-wheel' });
}

export async function readCurrentWheel(): Promise<CurrentWheelResponse> {
  if (usingControls()) return (await followCurrent()).data;

  return api<CurrentWheelResponse>('wheels/current/');
}

export function readCurrentWheelV2(): Promise<CurrentWheelV2Response> {
  return api<CurrentWheelV2Response>('wheels/current/', undefined, 'GET', { version: 'v2' });
}
