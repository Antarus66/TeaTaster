import { maxInfusions, units } from '@/shared/constants/tasting';

type Fields = Record<string, unknown>;

export function acceptance(value: unknown): boolean {
  return (
    fields(value, ['accepted', 'kind', 'locale', 'version', 'digest']) &&
    value.accepted === true &&
    value.kind === 'terms' &&
    (value.locale === 'en' || value.locale === 'ua' || value.locale === 'cs') &&
    typeof value.version === 'string' &&
    value.version.length > 0 &&
    value.version.length <= 64 &&
    typeof value.digest === 'string' &&
    /^[0-9a-f]{64}$/.test(value.digest)
  );
}

// Keep the exact supplied object for JSON serialization. Accessors and custom
// serializers could send different values from the ones checked here.
export function fields(value: unknown, allowed?: readonly string[]): value is Fields {
  if (!value || typeof value !== 'object' || Array.isArray(value) || 'toJSON' in value) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  if (prototype && (Object.getPrototypeOf(prototype) || !Object.hasOwn(prototype, 'constructor'))) {
    return false;
  }

  return Reflect.ownKeys(value).every((key) => {
    const property = Object.getOwnPropertyDescriptor(value, key);
    return (
      typeof key === 'string' &&
      (!allowed || allowed.includes(key)) &&
      property?.enumerable &&
      'value' in property
    );
  });
}

export function list(value: unknown): value is readonly unknown[] {
  if (
    !Array.isArray(value) ||
    'toJSON' in value ||
    Reflect.ownKeys(value).length !== value.length + 1
  ) {
    return false;
  }

  for (let index = 0; index < value.length; index++) {
    const property = Object.getOwnPropertyDescriptor(value, index);

    if (!property?.enumerable || !('value' in property)) return false;
  }

  return true;
}

function integer(value: unknown, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= max;
}

function uuid(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
}

function text(value: unknown, limit: number): value is string {
  return typeof value === 'string' && !value.includes('\0') && Array.from(value).length <= limit;
}

export function tea(body: unknown, partial = false) {
  if (!fields(body, ['name', 'producer', 'type', 'year'])) return false;

  const { name, producer, type, year } = body;
  return (
    Object.values(body).some((value) => value !== undefined) &&
    ((partial && name === undefined) || (text(name, 160) && !!name.trim())) &&
    ((partial && type === undefined) || integer(type)) &&
    (producer === undefined || text(producer, 160)) &&
    (year == null || integer(year, 9999))
  );
}

function picks({ picks, intensities }: Fields) {
  if (!list(picks) || !picks.length || !picks.every(uuid)) return false;

  const selected = new Set(picks.map((id) => id.toLowerCase()));

  if (selected.size !== picks.length) return false;

  if (intensities === undefined) return true;

  if (!fields(intensities)) return false;

  for (const [id, strength] of Object.entries(intensities)) {
    if (!selected.delete(id.toLowerCase()) || !integer(strength, 5)) return false;
  }

  return true;
}

const measurements = Object.keys(units);
const parameters = ['number', ...measurements];
const observation = [...parameters, 'picks', 'intensities'];

function groups(value: unknown, tracking?: boolean) {
  if (!list(value) || !value.length || value.length > maxInfusions) return false;

  const correction = tracking === undefined;
  const seen = new Set<number>();

  for (const group of value) {
    if (!fields(group, correction ? parameters : observation)) return false;

    const number = group.number;

    if (number === undefined) {
      if (tracking || value.length !== 1) return false;
    } else {
      if (tracking === false || !integer(number, maxInfusions) || seen.has(number)) return false;

      seen.add(number);
    }

    if (correction) {
      if (!measurements.some((key) => group[key] !== undefined)) return false;
    } else if (!picks(group)) {
      return false;
    }

    for (const key of measurements) {
      const field = group[key];

      if (field != null && (typeof field !== 'number' || !Number.isFinite(field) || field <= 0)) {
        return false;
      }
    }
  }

  return true;
}

const metadata = ['rating', 'notes', 'groups'];

function notesAndRating({ notes, rating }: Fields) {
  return (notes === undefined || text(notes, 20000)) && (rating == null || integer(rating, 5));
}

export function correction(body: unknown) {
  return (
    fields(body, metadata) &&
    Object.values(body).some((value) => value !== undefined) &&
    notesAndRating(body) &&
    (body.groups === undefined || groups(body.groups))
  );
}

export function submission(body: unknown) {
  if (
    !fields(body, [...metadata, 'draft_id', 'started_at', 'wheel', 'tea', 'inline', 'tracking'])
  ) {
    return false;
  }

  const { draft_id, started_at, wheel, tracking, inline } = body;

  if ((body.tea === undefined) === (inline === undefined)) return false;

  if (inline === undefined ? !integer(body.tea) : !tea(inline)) return false;

  return (
    uuid(draft_id) &&
    typeof started_at === 'string' &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(started_at) &&
    Number.isFinite(Date.parse(started_at)) &&
    integer(wheel) &&
    typeof tracking === 'boolean' &&
    notesAndRating(body) &&
    groups(body.groups, tracking)
  );
}

export function purge(body: unknown) {
  if (!fields(body, ['ids', 'entry_versions'])) return false;

  const { ids, entry_versions: versions } = body;
  return (
    list(ids) &&
    ids.length > 0 &&
    ids.length <= 100 &&
    new Set(ids).size === ids.length &&
    fields(versions) &&
    Object.keys(versions).length === ids.length &&
    ids.every((id) => integer(id) && uuid(versions[id]))
  );
}

export function consent(body: unknown) {
  return fields(body, ['include_notes']) && typeof body.include_notes === 'boolean';
}
