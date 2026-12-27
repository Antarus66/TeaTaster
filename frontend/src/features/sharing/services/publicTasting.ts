import { navigate } from '@/shared/http';
import { requirePublicFields } from '@/features/sharing/models/publicFields';
import type { PublicEnvelope } from '@/features/sharing/types/controls';
import type { PublicToken } from '@/features/sharing/types/resources';

function publicEntry(token: PublicToken): Promise<PublicEnvelope> {
  return navigate<PublicEnvelope>('v2_public_tasting', { token });
}

export async function readPublicTasting(token: PublicToken): Promise<PublicEnvelope['data']> {
  const { data } = await publicEntry(token);
  requirePublicFields(data);
  return data;
}
