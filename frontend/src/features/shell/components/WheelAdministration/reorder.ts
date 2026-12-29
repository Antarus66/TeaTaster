import type {
  WheelOrder,
  OrderResult,
} from '@/design-system/organisms/WheelAvailability/WheelAvailability';

export async function saveOrder(
  form: HTMLFormElement,
  move: WheelOrder,
  signal?: AbortSignal,
): Promise<OrderResult> {
  const data = new FormData(form);
  data.delete('choice');
  data.set('action', 'reorder');
  data.set('section', move.section);

  for (const id of move.before) data.append('before', id);

  for (const id of move.order) data.append('order', id);

  try {
    const response = await fetch(location.pathname, {
      method: 'POST',
      mode: 'same-origin',
      credentials: 'same-origin',
      redirect: 'error',
      signal,
      body: data,
    });

    if (signal?.aborted || response.redirected) return 'unknown';

    if (response.status === 204 && (await response.text()) === '') return 'saved';

    if (response.status === 409) return 'conflict';

    if (response.status === 400 || response.status === 403) return 'rejected';
  } catch {
    // A lost response can follow a committed transaction.
    return 'unknown';
  }
  return 'unknown';
}
