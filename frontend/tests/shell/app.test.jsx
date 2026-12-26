import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import i18n from '@/shared/i18n';
import { FlavorChip } from '@/design-system';
import LangControls from '@/features/shell/components/LangControls';

afterEach(cleanup);

test('chip removal', () => {
  const remove = vi.fn();
  render(
    <FlavorChip
      id="tea"
      variant="live"
      color="white"
      label="Tea"
      removeLabel="Remove Tea"
      onRemove={remove}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Remove Tea' }));
  expect(remove).toHaveBeenCalledOnce();
});

test('language menu changes locale', async () => {
  render(<LangControls />);
  fireEvent.click(screen.getByLabelText('Switch language'));
  fireEvent.click(await screen.findByText('Українська'));
  expect(i18n.language).toBe('ua');
  await waitFor(() => expect(document.getElementById('basic-menu')).toBeNull());
});
