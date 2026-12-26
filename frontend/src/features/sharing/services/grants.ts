import { api } from '@/shared/http';
import type {
  ConsentBody,
  ConsentResponse,
  ConsentRevision,
  Grant,
  GrantId,
  GrantManager,
  IssueResponse,
  IssueRevision,
  RevokeResponse,
  RevokeRevision,
} from '@/features/sharing/types/api';

export type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

function readGrant(id: GrantId<'get'>): Promise<Grant> {
  return api<Grant>('tastings/' + id + '/share/', undefined, 'GET');
}

function issueGrant(id: GrantId<'post'>, revision?: IssueRevision): Promise<IssueResponse> {
  return api<IssueResponse>('tastings/' + id + '/share/', undefined, 'POST', revision);
}

function changeConsent(
  id: GrantId<'patch'>,
  revision: ConsentRevision,
  body: ConsentBody,
): Promise<ConsentResponse> {
  return api<ConsentResponse>('tastings/' + id + '/share/', body, 'PATCH', revision);
}

function revokeGrant(id: GrantId<'delete'>, revision: RevokeRevision): Promise<RevokeResponse> {
  return api<RevokeResponse>('tastings/' + id + '/share/', undefined, 'DELETE', revision);
}

export function manageGrant(id: GrantId<'get'>): GrantManager {
  return (method: Method, revision?: string, include?: boolean) => {
    if (method === 'GET') return readGrant(id);

    if (method === 'POST') return issueGrant(id, revision);

    if (!revision) throw Error('Missing sharing revision');

    if (method === 'DELETE') return revokeGrant(id, revision);

    if (typeof include !== 'boolean') throw Error('Missing note consent');

    return changeConsent(id, revision, { include_notes: include });
  };
}
