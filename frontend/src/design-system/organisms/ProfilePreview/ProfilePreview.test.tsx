import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { ProfilePreview } from '@/design-system/organisms/ProfilePreview/ProfilePreview';
import { profileTree, infusions } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

const data = { tree: profileTree, tracking: true, groups: [infusions[0], infusions[2]] };
const saved = { data, title: 'Spring', revision: 2 };
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('reserves a passive offscreen drawing and disposes its observer', () => {
  const disconnect = vi.fn();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  const view = render(<ProfilePreview {...saved} />);
  expect(view.container.querySelector('canvas')).toBeNull();
  expect(view.getByRole('img', { name: /Spring.*Tea Room/ })).toBeTruthy();
  expect(view.queryByRole('button')).toBeNull();
  view.unmount();
  expect(disconnect).toHaveBeenCalled();
});

it('keeps unavailable artwork passive and never substitutes another face', () => {
  const view = render(<ProfilePreview {...saved} data={{ ...data, tree: null }} />);
  expect(view.container.textContent).toBeTruthy();
  expect(view.container.querySelector('canvas, button, a, [tabindex]')).toBeNull();
});

it('exposes an unnumbered set without a selector or popup', () => {
  const session = {
    tree: profileTree,
    tracking: false,
    groups: [{ picks: ['lemon'], fields: [] }],
  };
  const view = render(<ProfilePreview {...saved} data={session} />);
  expect(view.getByRole('img', { name: /Spring/ })).toBeTruthy();
  expect(view.container.querySelector('button, [aria-haspopup], dialog')).toBeNull();
});
