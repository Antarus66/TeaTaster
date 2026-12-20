import React from 'react';
import { it, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import '../i18n/i18n';
import MemberHeading from '../components/MemberHeading';
import HistoryResults from '../components/HistoryResults';
import HistoryFilters from '../components/HistoryFilters';
it('keeps start and applied criteria independent of empty results', () => {
  const start = vi.fn(),
    apply = vi.fn();
  render(
    <>
      <MemberHeading start={start} ready />
      <HistoryFilters types={[]} query={{ name: 'Jade', producer: 'Hill' }} onApply={apply} />
      <HistoryResults
        data={{ total: 0, results: [] }}
        filtered
        clear={() => apply({})}
        start={start}
      />
    </>,
  );
  fireEvent.click(screen.getAllByRole('button', { name: /Start/ })[0]);
  expect(start).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', { name: /Remove.*Producer/i }));
  expect(apply).toHaveBeenCalledWith({ name: 'Jade' });
});
