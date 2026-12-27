import { readPublicIdentity, type PublicIdentity } from '@/shared/constants/publicProfile';

export { documentSubstitutions, type PublicIdentity } from '@/shared/constants/publicProfile';

function builtIdentity(snapshot?: string): PublicIdentity {
  if (!snapshot) return readPublicIdentity({});

  const value: unknown = JSON.parse(snapshot);

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw Error('Invalid build identity');
  }

  return readPublicIdentity(Object.fromEntries(Object.entries(value)));
}

export const publicIdentity = builtIdentity(process.env.TEA_IDENTITY_SNAPSHOT);
