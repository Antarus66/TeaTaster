import { api } from '@/shared/http';
import type { CurrentWheelResponse, CurrentWheelV2Response } from '@/features/shell/types/api';

export function readCurrentWheel(): Promise<CurrentWheelResponse> {
  return api<CurrentWheelResponse>('wheels/current/');
}

export function readCurrentWheelV2(): Promise<CurrentWheelV2Response> {
  return api<CurrentWheelV2Response>('wheels/current/', undefined, 'GET', { version: 'v2' });
}
