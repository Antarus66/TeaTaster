import { navigate, observedTag, strongETag } from '@/shared/http';
import { requireGrant } from '@/features/sharing/models/grant';
import type { GrantManager, GrantAction } from '@/features/sharing/types/api';
import type {
  DetailEnvelope,
  DetailId,
  SharingEnvelope,
  UpdateSharingEnvelope,
} from '@/features/sharing/types/controls';
import type {
  SharingChange,
  SharingId,
  SharingTag,
  UpdateSharingId,
} from '@/features/sharing/types/resources';

type Source = SharingEnvelope | UpdateSharingEnvelope;

function openDetail(id: DetailId): Promise<DetailEnvelope> {
  return navigate<DetailEnvelope>('v2_tasting_detail', { relation: 'tasting', id });
}

function readSharing(id: SharingId, from: DetailEnvelope): Promise<SharingEnvelope> {
  return navigate<SharingEnvelope>('v2_sharing', { relation: 'sharing', id, from });
}

function updateSharing(
  id: UpdateSharingId,
  from: Source,
  action: Exclude<GrantAction, 'read'>,
  include?: boolean,
): Promise<UpdateSharingEnvelope> {
  const requiresEnabledGrant = action !== 'issue';

  if (from.data.enabled !== requiresEnabledGrant) throw Error('Unexpected sharing decision');

  if (action === 'consent') {
    if (typeof include !== 'boolean') throw Error('Missing note consent');

    const body: SharingChange = { include_notes: include };
    return navigate<UpdateSharingEnvelope>('v2_update_sharing', {
      relation: 'change-note-consent',
      id,
      from,
      body,
    });
  }

  if ((action !== 'issue' && action !== 'revoke') || include !== undefined) {
    throw Error('Expected one sharing decision');
  }

  const relation = action === 'issue' ? 'enable-sharing' : 'disable-sharing';
  return navigate<UpdateSharingEnvelope>('v2_update_sharing', { relation, id, from });
}

async function change(
  id: UpdateSharingId,
  from: Source,
  action: Exclude<GrantAction, 'read'>,
  include?: boolean,
) {
  const result = await updateSharing(id, from, action, include);
  const { enabled, path, include_notes } = result.data;

  if (action === 'consent') {
    if (!enabled || include_notes !== include || path !== from.data.path) {
      throw Error('Unexpected note consent');
    }
  } else if (enabled !== (action === 'issue') || include_notes) {
    throw Error('Unexpected sharing state');
  }

  return result;
}

// Each mounted drawer owns one observation. Discard it on every attempted write
// so that only a confirmed reply or an explicit fresh read permits another change.
export function manageGrant(id: DetailId): GrantManager {
  let latest: Source | undefined;
  let sequence = 0;
  return async (action: GrantAction, tag?: SharingTag, include?: boolean) => {
    const from = latest;
    latest = undefined;
    const attempt = ++sequence;
    let response: Source;

    if (action === 'read') {
      if (tag !== undefined || include !== undefined) throw Error('Unexpected read arguments');

      const detail = await openDetail(id);
      strongETag(observedTag(detail));

      if (attempt !== sequence) throw Error('Outdated tasting');

      response = await readSharing(id, detail);
    } else {
      if (!from || observedTag(from) !== tag) throw Error('Refresh this grant');

      response = await change(id, from, action, include);
    }

    if (attempt !== sequence) throw Error('Outdated grant');

    requireGrant(response.data);
    const etag = strongETag(observedTag(response));
    latest = response;
    return { ...response.data, etag };
  };
}
