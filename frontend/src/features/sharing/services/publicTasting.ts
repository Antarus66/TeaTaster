import { api } from '@/shared/http';
import type { PublicResponse, PublicToken } from '@/features/sharing/types/api';

export function readPublicTasting(token: PublicToken): Promise<PublicResponse> {
  return api<PublicResponse>('public/tastings/' + encodeURIComponent(token) + '/');
}
