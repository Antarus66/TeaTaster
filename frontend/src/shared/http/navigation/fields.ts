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

function planKey(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,50}$/.test(value);
}
function benefits(value: unknown): boolean {
  return (
    list(value) &&
    value.length <= 50 &&
    value.every(planKey) &&
    new Set(value).size === value.length
  );
}
export function membershipMatrix(body: unknown): boolean {
  if (
    !fields(body, ['plans']) ||
    !list(body.plans) ||
    !body.plans.length ||
    body.plans.length > 100
  ) {
    return false;
  }

  const keys = new Set<string>();

  for (const plan of body.plans) {
    if (
      !fields(plan, ['key', 'benefits']) ||
      !planKey(plan.key) ||
      !benefits(plan.benefits) ||
      keys.has(plan.key)
    ) {
      return false;
    }

    keys.add(plan.key);
  }

  return true;
}
export function membershipPlan(body: unknown, partial = false): boolean {
  const allowed = partial
    ? ['name', 'priority', 'is_active']
    : ['key', 'name', 'priority', 'benefits', 'is_active'];

  if (!fields(body, allowed) || !Object.keys(body).length) return false;

  if (!partial && (!planKey(body.key) || !benefits(body.benefits))) return false;

  return (
    ((partial && body.name === undefined) || (text(body.name, 100) && !!body.name.trim())) &&
    ((partial && body.priority === undefined) ||
      (typeof body.priority === 'number' &&
        Number.isSafeInteger(body.priority) &&
        body.priority >= 0)) &&
    ((partial && body.is_active === undefined) || typeof body.is_active === 'boolean')
  );
}
export function membershipGrant(body: unknown, replacement = false): boolean {
  const keys = replacement
    ? ['plan', 'starts_at', 'ends_at', 'operation_id', 'reason']
    : ['identity', 'plan', 'starts_at', 'ends_at', 'operation_id', 'reason'];

  if (
    !fields(body, keys) ||
    (!replacement && !uuid(body.identity)) ||
    !uuid(body.operation_id) ||
    !planKey(body.plan)
  ) {
    return false;
  }

  if (typeof body.starts_at !== 'string' || !Number.isFinite(Date.parse(body.starts_at))) {
    return false;
  }

  if (
    body.ends_at !== null &&
    (typeof body.ends_at !== 'string' ||
      !Number.isFinite(Date.parse(body.ends_at)) ||
      Date.parse(body.ends_at) <= Date.parse(body.starts_at))
  ) {
    return false;
  }

  return body.reason === undefined || text(body.reason, 1000);
}

export function invitationProof(body: unknown): boolean {
  return fields(body, ['locale']) && ['en', 'ua', 'cs'].includes(String(body.locale));
}
export function invitationAcceptance(body: unknown): boolean {
  return (
    fields(body, ['identity', 'confirm', 'code']) &&
    uuid(body.identity) &&
    body.confirm === true &&
    (body.code === undefined || (typeof body.code === 'string' && /^\d{6}$/.test(body.code)))
  );
}

export function invitationIssue(body: unknown): boolean {
  return (
    fields(body, ['email', 'plan', 'duration_months', 'operation_id', 'locale', 'note']) &&
    text(body.email, 254) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) &&
    planKey(body.plan) &&
    (body.duration_months === null ||
      (typeof body.duration_months === 'number' &&
        Number.isSafeInteger(body.duration_months) &&
        body.duration_months >= 1 &&
        body.duration_months <= 1200)) &&
    uuid(body.operation_id) &&
    ['en', 'ua', 'cs'].includes(String(body.locale)) &&
    (body.note === undefined || text(body.note, 1000))
  );
}
export function invitationResend(body: unknown): boolean {
  return (
    fields(body, ['locale', 'note']) &&
    ['en', 'ua', 'cs'].includes(String(body.locale)) &&
    (body.note === undefined || text(body.note, 1000))
  );
}
