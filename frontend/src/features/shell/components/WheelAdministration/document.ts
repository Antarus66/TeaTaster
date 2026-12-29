import { designs, type Design } from '@/design-system/wheels';
import type { Command, Problem } from '@/design-system/organisms/NamedWheels/NamedWheels';
import type { WheelAction } from '@/design-system/organisms/WheelAvailability/WheelAvailability';

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}
function choices(values: unknown) {
  if (!Array.isArray(values)) throw Error('Missing designs');

  const list = values.map((entry: unknown) => {
    if (!object(entry)) throw Error('Invalid choice');

    const design = designs.find((d) => d.style === entry.style);
    const allowed = design?.both ? ['TeaWheel', 'TeaRoom'] : [design?.stock];

    if (
      !design ||
      design.name !== entry.name ||
      design.premium !== entry.premium ||
      !Array.isArray(entry.collections) ||
      entry.collections.length !== allowed.length ||
      !allowed.every((key) => Array.isArray(entry.collections) && entry.collections.includes(key))
    ) {
      throw Error('Incompatible design catalog');
    }

    return design;
  });

  if (
    new Set(list).size !== list.length ||
    designs.some((d) => d.style !== 'classic' && !list.includes(d))
  ) {
    throw Error('Incomplete design catalog');
  }

  return list;
}
function row(entry: unknown, available: Design[]) {
  if (!object(entry)) throw Error('Missing wheel');

  const { id, key, publication, premium, name, enabled, primary, composition, artwork_version } =
    entry;
  const design = available.find((d) => d.style === entry.style);

  if (
    !design ||
    typeof id !== 'string' ||
    !/^[1-9]\d*$/.test(id) ||
    !positive(publication) ||
    typeof key !== 'string' ||
    !key ||
    typeof name !== 'string' ||
    !name.trim() ||
    typeof primary !== 'boolean' ||
    typeof enabled !== 'boolean' ||
    premium !== design.premium ||
    (primary && (!enabled || premium)) ||
    (composition !== 'TeaRoom' && composition !== 'TeaWheel') ||
    (!design.both && design.stock !== composition) ||
    artwork_version !== (composition === 'TeaRoom' ? 1 : design.artwork_version)
  ) {
    throw Error('Invalid wheel');
  }

  return {
    id,
    key,
    publication,
    name,
    enabled,
    primary,
    composition: composition as Design['stock'],
    premium,
    style: design.style,
    artwork_version,
  };
}
const errors: readonly Problem[] = ['name', 'conflict', 'unsupported', 'default', 'invalid'];
export function readDocument(doc: Document) {
  const data: unknown = JSON.parse(doc.getElementById('wheel-manager')?.textContent ?? 'null');

  if (
    !object(data) ||
    !object(data.collections) ||
    !positive(data.collections.TeaRoom) ||
    !positive(data.collections.TeaWheel) ||
    !Array.isArray(data.rows) ||
    typeof data.catalog !== 'string' ||
    !data.catalog
  ) {
    throw Error('Missing manager');
  }

  const available = choices(data.designs);
  const rows = data.rows.map((r: unknown) => row(r, available));
  const { selected } = data;
  const error = errors.find((e) => e === data.error);

  if (
    (data.error !== undefined && !error) ||
    (selected !== undefined &&
      (typeof selected !== 'string' || error || !rows.some((r) => r.id === selected))) ||
    rows.filter((r) => r.primary).length > 1 ||
    ['id', 'key', 'publication'].some(
      (k) => new Set(rows.map((r) => r[k as 'id' | 'key' | 'publication'])).size !== rows.length,
    )
  ) {
    throw Error('Invalid response');
  }

  const wheels = rows.map(({ id, name, publication, composition: collection, style }) => {
    const design = available.find((d) => d.style === style);

    if (!design) throw Error('Unsupported design');

    return { id, name, publication, collection, design };
  });
  const { TeaRoom, TeaWheel } = data.collections;
  return {
    rows,
    selected,
    error,
    wheels,
    choices: available,
    catalog: data.catalog,
    collections: { TeaRoom, TeaWheel },
  };
}
export type Snapshot = ReturnType<typeof readDocument>;
export function assignment(form: HTMLFormElement, command: Command) {
  const body = new FormData(form);
  body.delete('choice');
  const { id, design, collection, collections, operation, name, catalog, publication } = command;
  body.set('action', id ? 'edit' : 'create');

  if (id && publication) {
    body.set('choice', id);
    body.set('publication', String(publication));
  }

  body.set('name', name);
  body.set('collection', collection);
  body.set('design', design.style);
  body.set('composition_version', String(collections[collection]));
  body.set('operation', operation);
  body.set('catalog', catalog);
  return body;
}

export function change(form: HTMLFormElement, id: string, action: WheelAction) {
  const body = new FormData(form);
  body.set('choice', id);
  body.set('action', action);
  return body;
}

export async function request(
  signal: AbortSignal,
  expired: () => void,
  body?: FormData,
): Promise<Snapshot> {
  const response = await fetch(location.pathname, {
    method: body ? 'POST' : 'GET',
    body,
    signal,
    mode: 'same-origin',
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (
    response.status === 403 ||
    (response.redirected && new URL(response.url).pathname !== location.pathname)
  ) {
    expired();
    throw Error('Session expired');
  }

  if (![200, 400, 409].includes(response.status)) throw Error('Unavailable');

  const result = readDocument(new DOMParser().parseFromString(await response.text(), 'text/html'));
  signal.throwIfAborted();

  if (response.status !== (result.error === 'conflict' ? 409 : result.error ? 400 : 200)) {
    throw Error('Unexpected outcome');
  }

  return result;
}
