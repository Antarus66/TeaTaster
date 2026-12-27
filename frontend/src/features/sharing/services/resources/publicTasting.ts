import { api, type ResponseObserver } from '@/shared/http';
import { requirePublicFields } from '@/features/sharing/models/publicFields';
import type { PublicResponse, PublicToken } from '@/features/sharing/types/resources';

function getPublic(token: PublicToken, onResponse?: ResponseObserver): Promise<PublicResponse> {
  return api<PublicResponse>(
    'public/tastings/' + encodeURIComponent(token) + '/',
    undefined,
    'GET',
    {
      version: 'v2',
      onResponse,
    },
  );
}

export async function readPublicTasting(
  token: PublicToken,
  onResponse?: ResponseObserver,
): Promise<PublicResponse> {
  if (typeof token !== 'string' || !token) throw Error('Expected a public token');

  const result = await getPublic(token, onResponse);
  requirePublicFields(result);
  return result;
}
