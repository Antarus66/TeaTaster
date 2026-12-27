import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import '@/shared/i18n';
import { StyleGallery } from '@/design-system/organisms/StyleGallery/StyleGallery';
import { samplePath } from '@/design-system/organisms/StyleGallery/Thumbnail';
import { premium } from '@/design-system/profile/styles/catalog';

afterEach(cleanup);

test('a locked sample only receives local images with navigation, recovery and no apply', async () => {
  const change = vi.fn();
  render(<StyleGallery granted={false} style="lotus" change={change} />);
  fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('button', { name: /Brush wakes/ }));
  const dialog = screen.getByRole('dialog');
  const sample = within(dialog);
  expect(dialog.querySelector('canvas,input,svg[data-aroma-wheel]')).toBeNull();
  expect(sample.getByRole('img').getAttribute('src')).toBe(samplePath('en', 'brush', 'tower'));
  fireEvent.click(sample.getByRole('tab', { name: 'Taste profile' }));
  fireEvent.click(sample.getByRole('button', { name: /Ripple pools/ }));
  const image = sample.getByRole('img');
  expect(image.getAttribute('src')).toBe(samplePath('en', 'brush', 'profile'));
  fireEvent.error(image);
  expect(sample.getByText('This sample image is unavailable.')).toBeTruthy();
  fireEvent.click(sample.getByRole('button', { name: /All styles/ }));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(sample.getByRole('button', { name: /Classic/ }));
  expect(change).toHaveBeenCalledExactlyOnceWith('classic');
});

test.each(premium)('only granted choices apply %s', (key) => {
  const change = vi.fn();
  render(<StyleGallery granted style="classic" change={change} />);
  fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('dialog').querySelector('[data-style=' + key + ']')!);
  expect(change).toHaveBeenCalledExactlyOnceWith(key);
});
