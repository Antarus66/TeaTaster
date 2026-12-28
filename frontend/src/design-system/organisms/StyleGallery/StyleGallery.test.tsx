import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import '@/shared/i18n';
import { StyleGallery } from '@/design-system/organisms/StyleGallery/StyleGallery';
import { samplePath } from '@/design-system/organisms/StyleGallery/Thumbnail';
import { premium } from '@/design-system/profile/styles/catalog';

import type { WheelOption } from '@/shared/types/wheel';

const options: WheelOption[] = [
  { id: 2, key: 'minimal', name: 'Minimalist', style: 'minimalist', artwork_version: 1 },
  { id: 1, key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 },
  { id: 3, key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 1 },
];
beforeEach(() => {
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

test('a locked sample only receives local images with navigation, recovery and no apply', async () => {
  const change = vi.fn();
  render(<StyleGallery edition={options[2]} picker={{ options, choose: change }} />);
  fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('button', { name: /Brush wakes/ }));
  const dialog = screen.getByRole('dialog');
  const sample = within(dialog);
  expect(dialog.querySelector('canvas,input,svg[data-aroma-wheel]')).toBeNull();
  expect(sample.getByRole('img').getAttribute('src')).toBe(samplePath('en', 'brush', 'tower'));
  fireEvent.click(sample.getByRole('tab', { name: 'Taste profile' }));
  fireEvent.click(sample.getByRole('button', { name: /Ripple pools/ }));
  const image = sample.getByRole('img');
  expect(sample.getByRole('heading', { name: 'Ripple pools' })).toBeTruthy();
  expect(image.getAttribute('alt')?.match(/Ripple pools/g)).toHaveLength(1);
  expect(image.getAttribute('src')).toBe(samplePath('en', 'ripple', 'profile'));
  expect(image.getAttribute('src')).not.toBe(samplePath('en', 'brush', 'profile'));
  fireEvent.error(image);
  expect(sample.getByText('This sample image is unavailable.')).toBeTruthy();
  fireEvent.click(sample.getByRole('button', { name: /All wheels/ }));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(sample.getByRole('button', { name: /^Tea Room/ }));
  expect(change).toHaveBeenCalledExactlyOnceWith(options[1]);
});

test.each(premium)('an injected %s option stays preview-only', (key) => {
  const change = vi.fn();
  const injected = { ...options[0], id: 99, key, style: key };
  render(<StyleGallery picker={{ options: [...options, injected], choose: change }} />);
  fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('dialog').querySelector('[data-style=' + key + ']')!);
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByRole('img')).toBeTruthy();
});

test('an older draft keeps its identity and shows Tea Room in the picker', () => {
  const saved = { ...options[1], name: 'T room' };
  render(<StyleGallery edition={saved} picker={{ options, choose: vi.fn() }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Wheel Tea Room' }));
  expect(screen.getByRole('button', { pressed: true }).textContent).toContain('Tea Room');
  expect(saved.name).toBe('T room');
});

test('keeps custom free wheels selectable and locks both premium editions', () => {
  const choose = vi.fn();
  const extra = { ...options[0], id: 6, key: 'winter', name: 'Winter' };
  render(<StyleGallery edition={options[0]} picker={{ options: [extra, ...options], choose }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Wheel Glazed Cup' }));
  const dialog = screen.getByRole('dialog', { name: 'Choose a wheel' });
  expect(
    Array.from(
      dialog.querySelectorAll<HTMLButtonElement>('[data-choose]'),
      (node) => node.dataset.choose,
    ),
  ).toEqual(['winter', 'room']);

  for (const style of ['minimalist', 'lotus']) {
    fireEvent.click(dialog.querySelector('[data-style=' + style + ']:not([data-choose])')!);
    expect(choose).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('button', { name: /All wheels/ }));
  }

  fireEvent.click(within(dialog).getByRole('button', { name: /Winter/ }));
  expect(choose).toHaveBeenCalledExactlyOnceWith(extra);
});

test('only enabled samples are available in both the picker and its viewer', () => {
  const picker = { options, choose: vi.fn() };
  const view = render(<StyleGallery picker={{ ...picker, previews: ['folds'] }} />);
  fireEvent.click(screen.getByRole('button'));
  const dialog = screen.getByRole('dialog');
  expect(dialog.querySelector('[data-style=brush]')).toBeNull();
  fireEvent.click(dialog.querySelector('[data-style=folds]')!);
  expect(dialog.querySelectorAll('[data-sample]')).toHaveLength(1);
  view.rerender(<StyleGallery picker={{ ...picker, previews: [] }} />);
  expect(dialog.querySelector('[data-print]')).toBeNull();
  expect(within(dialog).getByText('Premium wheels')).toBeTruthy();
  expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(1);
  expect(picker.choose).not.toHaveBeenCalled();
});

test('an existing 136-aroma draft uses the Glazed Cup label', () => {
  const saved = { ...options[0], artwork_version: 2 };
  render(<StyleGallery edition={saved} picker={{ options, choose: vi.fn() }} />);
  expect(screen.getByRole('button', { name: 'Wheel Glazed Cup' })).toBeTruthy();
  expect(saved.name).toBe('Minimalist');
});

test('the successor is one premium Glazed Cup with its own artwork and count', () => {
  const choose = vi.fn();
  const successor = { ...options[0], id: 4, artwork_version: 2, name: 'Glazed Cup' };
  const current = [successor, ...options.slice(1)];
  render(
    <StyleGallery
      liveStyle={{ choose: vi.fn() }}
      edition={options[0]}
      picker={{ options: current, choose }}
    />,
  );
  fireEvent.click(screen.getByRole('button'));
  const cards = within(screen.getByRole('dialog')).getAllByRole('button', { name: /Glazed Cup/ });
  expect(cards).toHaveLength(1);
  expect(cards[0].getAttribute('aria-pressed')).toBe('false');
  expect(cards[0].textContent).toContain('136 aromas in 16 families');
  fireEvent.click(cards[0]);
  expect(choose).toHaveBeenCalledExactlyOnceWith(successor);
});
