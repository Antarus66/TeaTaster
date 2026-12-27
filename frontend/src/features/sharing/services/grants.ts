import { api, strongETag, usingControls, type ResponseObserver } from '@/shared/http';
import { manageControlledGrant } from '@/features/sharing/services/controls';
import type {
  ConsentBody,
  ConsentResponse,
  Grant,
  GrantId,
  GrantManager,
  GrantResponse,
  IfMatch,
  IssueResponse,
  Method,
  RevokeResponse,
} from '@/features/sharing/types/api';

export type { Method };

function readGrant(id: GrantId<'get'>, onResponse: ResponseObserver): Promise<GrantResponse> {
  return api<GrantResponse>('tastings/' + id + '/share/', undefined, 'GET', { onResponse });
}

function issueGrant(
  id: GrantId<'post'>,
  ifMatch: IfMatch<'post'>,
  onResponse: ResponseObserver,
): Promise<IssueResponse> {
  return api<IssueResponse>('tastings/' + id + '/share/', undefined, 'POST', {
    ifMatch,
    onResponse,
  });
}

function changeConsent(
  id: GrantId<'patch'>,
  ifMatch: IfMatch<'patch'>,
  body: ConsentBody,
  onResponse: ResponseObserver,
): Promise<ConsentResponse> {
  return api<ConsentResponse>('tastings/' + id + '/share/', body, 'PATCH', { ifMatch, onResponse });
}

function revokeGrant(
  id: GrantId<'delete'>,
  ifMatch: IfMatch<'delete'>,
  onResponse: ResponseObserver,
): Promise<RevokeResponse> {
  return api<RevokeResponse>('tastings/' + id + '/share/', undefined, 'DELETE', {
    ifMatch,
    onResponse,
  });
}

async function withTag(
  request: (observe: ResponseObserver) => Promise<GrantResponse>,
): Promise<Grant> {
  let tag: string | null = null;
  const grant = await request(({ headers }) => {
    tag = headers.get('ETag');
  });
  return { ...grant, etag: strongETag(tag) };
}

export function manageGrant(id: GrantId<'get'>): GrantManager {
  if (usingControls()) return manageControlledGrant(id);

  return (method: Method, etag?: string, include?: boolean) => {
    if (method === 'GET') return withTag((observe) => readGrant(id, observe));

    const proof = strongETag(etag);

    if (method === 'POST') return withTag((observe) => issueGrant(id, proof, observe));

    if (method === 'DELETE') return withTag((observe) => revokeGrant(id, proof, observe));

    if (typeof include !== 'boolean') throw Error('Missing note consent');

    return withTag((observe) => changeConsent(id, proof, { include_notes: include }, observe));
  };
}
