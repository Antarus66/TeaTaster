import { cleanup, render, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { HistoryAlbum } from '@/features/history/components/HistoryAlbum/HistoryAlbum';
import { spring } from '@stories/review/springMist';

afterEach(cleanup);

it('includes a single review link per tea and removes stale records', () => {
  const next = { ...spring, id: 2, tea: { ...spring.tea, name: 'Other tea' } };
  const page = render(<HistoryAlbum results={[spring, next]} />);
  const [first, second] = page.getAllByRole('article');
  const review = within(first).getByRole('link', { name: 'Spring Mist' });
  expect(review.getAttribute('href')).toBe('/tastings/1');
  expect(within(second).getByRole('link').getAttribute('href')).toBe('/tastings/2');

  expect(within(first).getAllByRole('link')).toHaveLength(1);
  expect(review.textContent).toBe('Spring Mist');
  expect(first.querySelector('[data-revision]')?.closest('a')).toBeNull();

  expect(first.querySelector('button,[aria-haspopup],[tabindex]')).toBeNull();
  page.rerender(<HistoryAlbum results={[next]} />);
  expect(page.queryByText('Spring Mist')).toBeNull();
  expect(page.getAllByRole('link')).toHaveLength(1);
});

it('keeps the same single action when a saved drawing is unavailable', () => {
  const item = {
    ...spring,
    rating: null,
    tracking: false,
    tea: { ...spring.tea, producer: '' },
    profile: { tree: null, tracking: false, groups: [{ picks: ['0'], fields: [] }] },
  };
  const view = render(<HistoryAlbum results={[item]} />);
  expect(view.getByRole('link', { name: 'Spring Mist' }).getAttribute('href')).toBe('/tastings/1');
  expect(view.queryByRole('img')).toBeNull();
  expect(view.container.querySelector('footer')?.textContent).not.toMatch(/infusion/i);
  expect(view.queryByRole('button')).toBeNull();
  expect(view.queryByRole('dialog')).toBeNull();
});

it('observes card sizes without feeding the resulting grid height back into placement', () => {
  const targets = new Set<Element>();
  class Watch {
    observe(element: Element) {
      targets.add(element);
    }
    disconnect() {
      targets.clear();
    }
  }
  vi.stubGlobal('ResizeObserver', Watch);
  try {
    const row = { ...spring, profile: { ...spring.profile, tree: null } };
    const view = render(<HistoryAlbum results={[row]} />);
    const card = view.getByRole('article');
    expect(targets.has(card)).toBe(true);
    expect([...targets]).not.toContain(card.parentElement);
    view.rerender(<HistoryAlbum results={[]} />);
    expect(targets.has(card)).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});
