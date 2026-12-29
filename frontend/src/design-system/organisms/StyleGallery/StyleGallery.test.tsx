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
  fireEvent.click(screen.getByRole('button', { name: 'Wheel: Tea Room' }));
  expect(screen.getByRole('button', { pressed: true }).textContent).toContain('Tea Room');
  expect(saved.name).toBe('T room');
});

test('keeps custom free wheels selectable and locks both premium editions', () => {
  const choose = vi.fn();
  const extra = { ...options[0], id: 6, key: 'winter', name: 'Winter' };
  render(<StyleGallery edition={options[0]} picker={{ options: [extra, ...options], choose }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Wheel: Glazed Cup' }));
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
  expect(dialog.querySelector('[data-style=folds]')?.parentElement).toBe(
    dialog.querySelector('[data-style=lotus]')?.parentElement,
  );
  fireEvent.click(dialog.querySelector('[data-style=folds]')!);
  expect(dialog.querySelectorAll('[data-sample]')).toHaveLength(1);
  view.rerender(<StyleGallery picker={{ ...picker, previews: [] }} />);
  expect(dialog.querySelector('[data-print]')).toBeNull();
  expect(within(dialog).getByText('Premium wheels')).toBeTruthy();
  expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(1);
  expect(picker.choose).not.toHaveBeenCalled();
});

test('an existing 128-aroma draft uses the Glazed Cup label', () => {
  const saved = { ...options[0], artwork_version: 2 };
  render(<StyleGallery edition={saved} picker={{ options, choose: vi.fn() }} />);
  expect(screen.getByRole('button', { name: 'Wheel: Glazed Cup' })).toBeTruthy();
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
  expect(cards[0].textContent).toContain('128 aromas in 16 families');
  fireEvent.click(cards[0]);
  expect(choose).toHaveBeenCalledExactlyOnceWith(successor);
});

test('keep supplied section and sample order independent of the active wheel', () => {
  const citrus: WheelOption = {
    id: 6,
    key: 'citrus',
    name: 'Citrus',
    style: 'citrus',
    artwork_version: 1,
  };
  const shino: WheelOption = {
    id: 7,
    key: 'shino',
    name: 'Shino',
    style: 'shino',
    artwork_version: 1,
  };
  const choices = [citrus, options[2], options[1], options[0], shino];
  const choose = vi.fn();
  render(
    <StyleGallery
      edition={options[1]}
      picker={{
        options: choices,
        choose,
        previews: ['ripple', 'brush', 'folds'],
        premiumOrder: ['ripple', 'lotus', 'brush', 'minimal', 'folds'],
      }}
    />,
  );
  fireEvent.click(screen.getByRole('button'));
  const dialog = screen.getByRole('dialog');
  expect(
    Array.from(dialog.querySelectorAll('[data-style]'), (el) => el.getAttribute('data-style')),
  ).toEqual(['citrus', 'classic', 'shino', 'ripple', 'lotus', 'brush', 'minimalist', 'folds']);
  expect(dialog.querySelector('[aria-pressed=true]')?.getAttribute('data-choose')).toBe('room');
  fireEvent.click(dialog.querySelector('[data-style=brush]')!);
  expect(
    Array.from(dialog.querySelectorAll('[data-sample]'), (el) => el.getAttribute('data-sample')),
  ).toEqual(['ripple', 'brush', 'folds']);
  expect(choose).not.toHaveBeenCalled();
});
test('omitted previews use the original samples while an empty list hides the section', () => {
  const picker = { options: [options[1]], choose: vi.fn() };
  const view = render(<StyleGallery picker={picker} />);
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('dialog').querySelectorAll('[data-style]')).toHaveLength(4);
  view.rerender(<StyleGallery picker={{ ...picker, previews: [] }} />);
  expect(screen.queryByText('Premium wheels')).toBeNull();
});

const ink: WheelOption = {
  id: 71,
  key: 'ink-currents',
  name: 'Ink currents',
  style: 'brush',
  artwork_version: 1,
  composition: 'TeaWheel',
  premium: true,
};
const named = { ...ink, id: 72, key: 'evening', name: 'Evening' };
const second = { ...named, id: 73, key: 'dawn', name: 'Dawn' };
const roomPrint: WheelOption = {
  ...named,
  id: 74,
  key: 'spring',
  name: 'Spring',
  composition: 'TeaRoom',
};

test('two names for the same design and collection select distinct publications', () => {
  const choose = vi.fn();
  const temporary = vi.fn();
  render(
    <StyleGallery
      edition={named}
      picker={{ options: [named, second], choose, activeId: second.id, previews: [] }}
      liveStyle={{ choose: temporary }}
    />,
  );
  fireEvent.click(screen.getByRole('button'));
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByRole('button', { pressed: true }).textContent).toContain('Dawn');
  fireEvent.click(dialog.getByRole('button', { name: /Evening/ }));
  expect(choose).toHaveBeenCalledExactlyOnceWith(named);
  expect(temporary).not.toHaveBeenCalledWith('brush');
});

test('published locked sheets follow enabled names and collection with no temporary fallback', () => {
  const choose = vi.fn();
  render(<StyleGallery picker={{ options: [ink, named, roomPrint], choose }} />);
  fireEvent.click(screen.getByRole('button'));
  const dialog = screen.getByRole('dialog');
  expect(dialog.querySelectorAll('[data-style]')).toHaveLength(3);
  fireEvent.click(within(dialog).getByRole('button', { name: /Evening/ }));
  expect(screen.getByRole('img').getAttribute('src')).toBe(
    '/styles/spring-mist-v3/en/tower/brush.webp',
  );
  expect(dialog.querySelectorAll('[data-sample]')).toHaveLength(3);
  fireEvent.click(screen.getByRole('button', { name: 'Spring' }));
  expect(screen.getByRole('img').getAttribute('src')).toBe(
    '/styles/spring-mist-v1/en/tower/brush.webp',
  );
  expect(screen.getByRole('heading').textContent).toBe('Spring');
  expect(choose).not.toHaveBeenCalled();
});
