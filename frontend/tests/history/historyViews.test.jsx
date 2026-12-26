import React from 'react';
import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import '@/shared/i18n';
import MemberHeading from '@/features/history/components/MemberHeading';
import HistoryResults from '@/features/history/components/HistoryResults';
import HistoryFilters from '@/features/history/components/HistoryFilters/HistoryFilters';
import { occurrences, spring } from '@stories/review/springMist';

it('keeps start and applied criteria independent of empty results', () => {
  const start = vi.fn();
  const apply = vi.fn();

  const clearFilters = () => apply({});

  render(
    <>
      <MemberHeading start={start} ready />
      <HistoryFilters types={[]} query={{ name: 'Jade', producer: 'Hill' }} onApply={apply} />
      <HistoryResults
        data={{ total: 0, results: [] }}
        filtered
        clear={clearFilters}
        start={start}
      />
    </>,
  );
  fireEvent.click(screen.getAllByRole('button', { name: /Start/ })[0]);
  expect(start).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', { name: /Remove.*Producer/i }));
  expect(apply).toHaveBeenCalledWith({ name: 'Jade' });
});

it('preserves every choice from three groups on a single summary', () => {
  const picks = occurrences.flatMap((g) => g.picks);
  expect(picks).toHaveLength(16);
  expect([...new Set(picks)]).toEqual(spring.choices.map((c) => c.id));
  const record = {
    ...spring,
    rating: null,
    tea: { ...spring.tea, producer: '', name: 'Tea'.repeat(60) },
    started_at: '2026-11-01T00:01:00',
  };
  const { container, rerender } = render(<HistoryResults data={{ total: 1, results: [record] }} />);
  expect(container.querySelectorAll('.pill')).toHaveLength(15);
  expect(container.querySelector('time').textContent).not.toContain(':');

  for (const state of [{ pending: true }, { error: true }, { filtered: true }, {}]) {
    rerender(<HistoryResults data={{ total: 0, results: [] }} {...state} />);
    expect(container.querySelector('article')).toBeNull();
    expect(container.textContent).not.toBe('');
  }
});

it('offers distinct recovery and draft-aware start callbacks', () => {
  const clear = vi.fn();
  const start = vi.fn();
  const { container } = render(
    <HistoryResults data={{ total: 0, results: [] }} filtered clear={clear} start={start} />,
  );

  for (const button of container.querySelectorAll('button')) {
    fireEvent.click(button);
  }

  expect(clear).toHaveBeenCalledOnce();
  expect(start).toHaveBeenCalledOnce();
});
