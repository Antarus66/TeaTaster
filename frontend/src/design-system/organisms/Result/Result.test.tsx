import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { ProfileHeaderScope, ProfileHeaderSlot } from '@/design-system/profile/header';
import { Result } from '@/design-system/organisms/Result/Result';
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
