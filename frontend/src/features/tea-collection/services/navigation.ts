import { navigate, traverse } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { Tea } from '@/shared/types/tea';
import type { TeaChange } from '@/features/tea-collection/types/api';
import type {
  CreatedTeaEnvelope,
  CreateTeaBody,
  TeaPageEnvelope,
  TeaQuery,
  TeaTypesEnvelope,
  UpdatedTeaEnvelope,
  UpdateTeaBody,
  UpdateTeaId,
} from '@/features/tea-collection/types/resources';

// A refreshed list must not replace the proof for an editor that is still open.
// Keys are the displayed rows, never IDs. Cloning a row cannot copy its authority.
const pages = new WeakMap<Tea, TeaPageEnvelope>();

export function discoverTypes(): Promise<TeaTypesEnvelope> {
  return navigate<TeaTypesEnvelope>('v2_tea_types', { relation: 'tea-types' });
}

export async function discoverTeas(query: Pick<TeaQuery, 'archived'>, current: () => boolean) {
  function read(from?: TeaPageEnvelope): Promise<TeaPageEnvelope> {
    return navigate<TeaPageEnvelope>(
      'v2_teas',
      from ? { relation: 'next', from } : { relation: 'teas', query },
    );
  }

  const entries = await traverse<TeaPageEnvelope>(read, current);
  return entries.map(({ row, from }) => {
    if ((row.archived_at !== null) !== Boolean(query.archived)) {
      throw Error('Unexpected archive state');
    }

    const tea = teaDetails(row);
    pages.set(tea, from);
    return tea;
  });
}

function createTea(body: CreateTeaBody): Promise<CreatedTeaEnvelope> {
  return navigate<CreatedTeaEnvelope>('v2_create_tea', { relation: 'create-tea', body });
}

function updateTea(
  from: TeaPageEnvelope,
  id: UpdateTeaId,
  change: TeaChange,
): Promise<UpdatedTeaEnvelope> {
  if ('archive' in change) {
    if (typeof change.archive !== 'boolean' || Object.keys(change).length !== 1) {
      throw Error('Unexpected archive change');
    }

    const relation = change.archive ? 'archive' : 'reactivate';
    return navigate<UpdatedTeaEnvelope>('v2_update_tea', { relation, id, from });
  }

  return navigate<UpdatedTeaEnvelope>('v2_update_tea', {
    relation: 'edit-tea',
    id,
    from,
    body: change satisfies UpdateTeaBody,
  });
}

export async function applyTeaChange(
  id: UpdateTeaId,
  change: TeaChange,
  reviewed?: Tea,
): Promise<void> {
  if (id === 0 && !('archive' in change) && !reviewed) {
    await createTea(change);
    return;
  }

  const from = reviewed && pages.get(reviewed);

  if (!from || !reviewed || reviewed.id !== id) throw Error('Missing reviewed tea');

  const result = await updateTea(from, id, change);
  const archived = 'archive' in change ? change.archive : reviewed.archived_at !== null;

  if ((result.data.archived_at !== null) !== archived) throw Error('Unexpected archive state');

  pages.delete(reviewed);
}
