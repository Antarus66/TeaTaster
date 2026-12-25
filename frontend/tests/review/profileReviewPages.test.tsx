import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '@/shared/i18n';
import { OwnerReview } from '@/features/review';
import { LangControls, Privacy } from '@/shell';
import type { Display } from '@/domain/tasting';
import { PublicReview } from '@/features/sharing/components/PublicReview/PublicReview';
import { profileResult } from '../../stories/profile/profileFixtures';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,

    addEventListener() {},

    removeEventListener() {},
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const historical: Display = {
  ...profileResult,
  wheel: {
    ...profileResult.wheel,
    root: {
      color: '',
      children: [
        { id: 'retired', kind: 'leaf', en: 'Retired plum', ua: 'Слива', color: '#334455' },
      ],
    },
  },
  groups: [
    { number: 1, picks: ['retired'], intensities: { retired: 4 } },
    { number: 20, picks: ['retired'] },
  ],
};

const inspect = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));

it('resolves both kinds of observations against a retired wheel and clears them on revocation', () => {
  const { rerender } = render(<PublicReview language={<LangControls />} />);
  expect(screen.getByText('Loading…')).toBeTruthy();
  expect(screen.queryByRole('tab')).toBeNull();
  rerender(<PublicReview language={<LangControls />} result={historical} />);
  expect(screen.getAllByText('Retired plum')).toHaveLength(2);
  inspect('Taste profile');
  expect(
    screen.getByRole('button', {
      name: 'Retired plum · Infusion 1 · Intensity 4 of 5 · Leading note',
    }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', {
      name: 'Retired plum · Infusion 20 · Intensity unset, shown at 4 of 5',
    }),
  ).toBeTruthy();
  expect(screen.queryByRole('slider')).toBeNull();
  rerender(<PublicReview language={<LangControls />} result={null} />);
  expect(screen.getByText('Unavailable')).toBeTruthy();
  expect(screen.queryByRole('tab')).toBeNull();
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.queryByText(/Retired plum/)).toBeNull();
});

it('keeps an untracked public tasting read-only and unnumbered in both projections', () => {
  render(
    <PublicReview
      language={<LangControls />}
      result={{ ...historical, tracking: false, groups: [{ picks: ['retired'] }] }}
    />,
  );
  for (const name of ['Taste profile', 'Taste evolution 3D']) {
    inspect(name);
    expect(
      screen.getByRole('button', { name: 'Retired plum · Intensity unset, shown at 4 of 5' }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Play|Infusion|Edit metadata|Taste again/ }),
    ).toBeNull();
  }
});

it('keeps pending and archived owner restrictions after inspecting the profile', () => {
  const actions = { again: vi.fn(), trash: vi.fn(), update: vi.fn() };
  const result = { ...historical, id: 2 };
  const { rerender } = render(
    <OwnerReview Privacy={Privacy} result={result} ready={false} {...actions} />,
  );
  inspect('Taste evolution 3D');
  inspect('Full wheel');
  expect(screen.getByRole('button', { name: 'Taste again' }).hasAttribute('disabled')).toBe(true);
  rerender(
    <OwnerReview
      Privacy={Privacy}
      result={{ ...result, tea: { ...result.tea, archived_at: '2026-12-01' } }}
      ready
      {...actions}
    />,
  );
  expect(screen.queryByRole('button', { name: 'Taste again' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Edit metadata' })).toBeTruthy();
  for (const action of Object.values(actions)) {
    expect(action).not.toHaveBeenCalled();
  }
});
