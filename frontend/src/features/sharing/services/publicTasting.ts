import { api, navigate, usingControls } from '@/shared/http';
import { requirePublicFields } from '@/features/sharing/models/publicFields';
import type { PublicEnvelope } from '@/features/sharing/types/controls';
import type { PublicResponse, PublicToken } from '@/features/sharing/types/api';
import type { PublicToken as EntryToken } from '@/features/sharing/types/resources';

function publicEntry(token: EntryToken): Promise<PublicEnvelope> {
  return navigate<PublicEnvelope>('v2_public_tasting', { token });
}

export async function readPublicTasting(token: PublicToken): Promise<PublicResponse> {
  if (usingControls()) {
    const { data } = await publicEntry(token);
    requirePublicFields(data);
    return data;
  }

  return api<PublicResponse>('public/tastings/' + encodeURIComponent(token) + '/');
}
