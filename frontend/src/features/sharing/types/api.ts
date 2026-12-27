import type { ObservedGrant } from '@/features/sharing/types/controls';
import type { SharingTag } from '@/features/sharing/types/resources';

export type Grant = ObservedGrant;
export type GrantAction = 'read' | 'issue' | 'consent' | 'revoke';

export interface GrantManager {
  (action: 'read'): Promise<Grant>;
  (action: 'issue' | 'revoke', etag: SharingTag): Promise<Grant>;
  (action: 'consent', etag: SharingTag, include: Grant['include_notes']): Promise<Grant>;
}
