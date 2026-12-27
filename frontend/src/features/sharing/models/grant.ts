import type { SharingResponse } from '@/features/sharing/types/resources';

export function requireGrant({ enabled, include_notes, path }: SharingResponse) {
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
