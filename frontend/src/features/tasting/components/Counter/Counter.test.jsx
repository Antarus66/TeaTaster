import '@/shared/i18n';
import React from 'react';
import { expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import Counter from '@/features/tasting/components/Counter/Counter';

test('bounds and gaps', () => {
  const set = vi.fn();
  const { rerender } = render(<Counter value={1} set={set} />);
  expect(screen.getByLabelText('Previous infusion').disabled).toBe(true);
  const field = screen.getByRole('spinbutton');

  for (const value of ['0', '21', '2.1', '5']) {
    fireEvent.change(field, { target: { value } });
    fireEvent.blur(field);
  }

  expect(set.mock.calls).toEqual([[5]]);
  rerender(<Counter value={20} set={set} />);
  expect(screen.getByLabelText('Next infusion').disabled).toBe(true);
});
