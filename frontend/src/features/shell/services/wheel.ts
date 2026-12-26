import { api } from '@/shared/http';
import type { CurrentWheelResponse } from '@/features/shell/types/api';

export function readCurrentWheel(): Promise<CurrentWheelResponse> {
  return api<CurrentWheelResponse>('wheels/current/');
}
