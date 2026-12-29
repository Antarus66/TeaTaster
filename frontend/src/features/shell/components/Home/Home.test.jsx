import '@/shared/i18n';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import Home from '@/features/shell/components/Home/Home';

const { start, resume, session, draft, measure } = vi.hoisted(() => ({
  start: vi.fn(),
  resume: vi.fn(),
  session: { user: null },
  draft: { ready: true },
  measure: vi.fn(),
}));

vi.mock('@/features/account', () => ({ useSession: () => session }));
vi.mock('@/features/history', () => ({}));
vi.mock('@/features/tasting', () => ({ useDraft: () => ({ ...draft, start, resume }) }));
vi.mock('@/shared/hooks', () => ({ useSquare: () => ({ size: 0 }) }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  Object.assign(session, { user: null, failed: false });
  Object.assign(draft, { ready: true, draft: undefined });
});

function renderGuest() {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: measure,
    removeEventListener: measure,
  }));
  return render(<Home />);
}

test('the guest sample changes without reading a wheel or starting a draft', () => {
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  const { unmount } = renderGuest();
  expect(screen.getAllByRole('figure')).toHaveLength(3);
  const jasmine = screen.getByRole('button', { name: 'Jasmine' });
  expect(jasmine.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(jasmine);
  expect(jasmine.getAttribute('aria-pressed')).toBe('false');
  expect(start).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
  unmount();
  expect(measure).toHaveBeenCalledTimes(2);
});

test('explicit Start supplies no sample picks and Resume uses the existing draft', () => {
  draft.draft = {};
  renderGuest();
  fireEvent.click(screen.getByRole('button', { name: 'Pear' }));
  fireEvent.click(screen.getByRole('button', { name: 'Start tasting' }));
  fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
  expect(start).toHaveBeenCalledExactlyOnceWith();
  expect(resume).toHaveBeenCalledExactlyOnceWith();
});

test('an unresolved or failed session hides the guest sample', () => {
  session.user = undefined;
  const { rerender } = renderGuest();
  expect(screen.queryAllByRole('figure')).toHaveLength(0);
  Object.assign(session, { user: null, failed: true });
  rerender(<Home />);
  expect(screen.queryAllByRole('figure')).toHaveLength(0);
});
