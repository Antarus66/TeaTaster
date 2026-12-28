import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { ProfileHeaderScope, ProfileHeaderSlot } from '@/design-system/profile/header';
import { Result } from '@/design-system/organisms/Result/Result';
import { flowingDraft } from '@stories/tasting/LiveFixture';
import { profileResult } from '@stories/profile/profileFixtures';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        this.callback(
          [{ contentRect: new DOMRectReadOnly(0, 0, 720, 720) } as ResizeObserverEntry],
          this,
        );
      }
      disconnect() {}
      unobserve() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('preserves a read-only premium wheel with no gallery regardless of current access', () => {
  const edition = { key: 'ink-brush', style: 'brush', name: 'Ink currents', artwork_version: 1 };
  const saved = { ...profileResult, wheel: { ...profileResult.wheel, edition } };
  function review(granted?: boolean) {
    return (
      <ProfileHeaderScope access={granted === undefined ? undefined : { generation: 1, granted }}>
        <ProfileHeaderSlot />
        <Result result={saved} />
      </ProfileHeaderScope>
    );
  }
  const { container, rerender } = render(review(true));

  for (const granted of [true, false, undefined]) {
    rerender(review(granted));
    expect(container.querySelector('[data-trigger=gallery]')).toBeNull();
    expect(container.querySelector('[data-saved-wheel]')?.textContent).toBe(
      'Saved with this wheel · Ink currents · Brush wakes',
    );
    expect(container.querySelectorAll('[data-artwork=ink] [data-ring]')).toHaveLength(142);
    expect(container.querySelector('[data-ring][role=button]')).toBeNull();
    expect(container.querySelector('[data-id="0"][data-selected=true]')).toBeTruthy();
  }

  rerender(<Result result={profileResult} />);
  expect(container.querySelector('[data-artwork=classic]')).toBeTruthy();
  expect(container.querySelector('[data-saved-wheel]')).toBeNull();
});

it.each([
  [3, '[data-flowing=true]'],
  [4, '[data-artwork=cloudy-mountains]'],
])(
  'inspects an anonymous revision %i without private metadata or editable notes',
  (revision, selector) => {
    const result = {
      started_at: profileResult.started_at,
      tracking: true,
      tea: profileResult.tea,
      rating: profileResult.rating,
      wheel: { revision, root: flowingDraft.wheel.root },
      groups: [{ number: 1, picks: ['lemon'] }],
    };
    const { container, getByRole } = render(<Result result={result} />);
    expect(container.querySelectorAll(selector + ' [data-ring]')).toHaveLength(136);
    expect(container.querySelector('[data-trigger=gallery]')).toBeNull();
    expect(container.querySelector('[data-saved-wheel]')).toBeNull();
    const citrus = getByRole('button', { name: 'Citrus' });
    fireEvent.click(citrus);
    expect(
      container.querySelector('[data-family-browser] [data-picked=true]')?.textContent,
    ).toContain('Lemon');
    expect(
      container.querySelector(
        '[data-ring][role=button], [data-tier=detail][role=button], [data-family-browser] [data-strength-id]',
      ),
    ).toBeNull();
    fireEvent.keyDown(citrus, { key: 'Escape' });
    expect(document.activeElement).toBe(citrus);
    expect(container.querySelector('[data-id=lemon][data-selected=true]')).toBeTruthy();
  },
);
