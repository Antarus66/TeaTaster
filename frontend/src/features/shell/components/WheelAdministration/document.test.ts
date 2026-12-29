import { afterEach, expect, test, vi } from 'vitest';
import { designs, wheelDesigns } from '@/design-system/wheels';
import {
  assignment,
  readDocument,
  request,
} from '@/features/shell/components/WheelAdministration/document';

const ink = {
  key: 'morning',
  id: '1',
  name: 'Morning ink',
  style: 'brush',
  artwork_version: 1,
  composition: 'TeaWheel',
  premium: true,
  publication: 41,
  enabled: false,
  primary: false,
};
const data = {
  designs: designs.map(({ style, name, premium, both, stock }) => ({
    style,
    name,
    premium,
    collections: both ? ['TeaWheel', 'TeaRoom'] : [stock],
  })),
  rows: [ink, { ...ink, key: 'evening', id: '2', name: 'Evening ink', publication: 42 }],
  collections: { TeaRoom: 2, TeaWheel: 1 },
  catalog: 'stock',
};
function doc(value: unknown) {
  const page = document.implementation.createHTMLDocument();
  const script = page.createElement('script');
  script.type = 'application/json';
  script.id = 'wheel-manager';
  script.textContent = JSON.stringify(value);
  page.body.appendChild(script);
  return page;
}
afterEach(() => vi.unstubAllGlobals());
test('Repeated pairings use independent wheel and publication IDs', () => {
  const snapshot = readDocument(doc(data));
  expect(snapshot.wheels.map((w) => w.design)).toEqual([wheelDesigns.brush, wheelDesigns.brush]);
  const form = document.createElement('form');
  form.innerHTML =
    '<input name="csrfmiddlewaretoken" value="token"><input name="action"><input name="choice">';
  const command = { ...snapshot, ...snapshot.wheels[1], operation: 'sample' };
  const edit = assignment(form, command);
  expect(Object.fromEntries(edit)).toEqual({
    csrfmiddlewaretoken: 'token',
    action: 'edit',
    choice: '2',
    name: 'Evening ink',
    design: 'brush',
    collection: 'TeaWheel',
    composition_version: '1',
    catalog: 'stock',
    publication: '42',
    operation: 'sample',
  });
  const create = assignment(form, {
    ...command,
    id: '',
    publication: undefined,
    collection: 'TeaRoom',
  });
  expect(create.get('action')).toBe('create');
  expect(create.get('composition_version')).toBe('2');
  expect(create.has('publication')).toBe(false);
  expect(create.has('choice')).toBe(false);
});
test('Restricted drawings stay absent while Ink currents can still use TeaRoom', () => {
  const snapshot = readDocument(
    doc({
      ...data,
      rows: [{ ...ink, composition: 'TeaRoom' }],
      designs: data.designs.filter((d) => d.style !== 'classic'),
    }),
  );
  expect(snapshot.choices.some((d) => d.style === 'classic')).toBe(false);
  expect(snapshot.wheels[0].collection).toBe('TeaRoom');
});
test('Reject mixed contracts, non-unique IDs and unconfirmed selections', () => {
  for (const bad of [
    { rows: [ink, ink] },
    { selected: '3' },
    { selected: '1', error: 'conflict' },
    { error: 'other' },
    { designs: [...data.designs, data.designs[0]] },
    { designs: data.designs.slice(1) },
    { collections: { TeaRoom: 0, TeaWheel: 1 } },
    ...[
      { style: 'unknown' },
      { artwork_version: 9 },
      { publication: '1' },
      { premium: false },
      { primary: true },
      { composition: 'reference' },
    ].map((fields) => ({ rows: [{ ...ink, ...fields }] })),
  ]) {
    expect(() => readDocument(doc({ ...data, ...bad }))).toThrow();
  }
});
test('Failures and session changes cannot acknowledge a write', async () => {
  const expired = vi.fn();
  const send = vi
    .fn()
    .mockResolvedValueOnce(new Response('', { status: 403 }))
    .mockResolvedValueOnce(new Response('<p>Login</p>'))
    .mockResolvedValueOnce(new Response(doc(data).documentElement.outerHTML));
  vi.stubGlobal('fetch', send);
  const controller = new AbortController();
  await expect(request(controller.signal, expired)).rejects.toThrow();
  expect(expired).toHaveBeenCalledOnce();
  await expect(request(controller.signal, expired)).rejects.toThrow();
  controller.abort();
  await expect(request(controller.signal, expired)).rejects.toThrow();
});
