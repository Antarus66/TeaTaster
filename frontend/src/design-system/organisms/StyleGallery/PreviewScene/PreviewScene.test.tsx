// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import '@/shared/i18n';
import { PreviewScene } from '@/design-system/organisms/StyleGallery/PreviewScene/PreviewScene';

vi.mock('@/design-system/organisms/ProfileScene/ProfileScene', () => ({
  default: ({
    data,
    state,
  }: {
    data: { groups: readonly unknown[] };
    state: { names: boolean };
  }) => <div data-testid="profile">{`${data.groups.length}:${state.names}`}</div>,
}));

const sample = { kind: 'temporary', key: 'brush', style: 'brush', teaWheel: true } as const;

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);
afterEach(cleanup);

test('current and historical projections use their own fixed examples and show aroma names', () => {
  const { rerender } = render(<PreviewScene sample={sample} view="profile" />);
  expect(screen.getByTestId('profile').textContent).toBe('8:true');
  rerender(<PreviewScene sample={{ ...sample, teaWheel: false, key: 'older' }} view="profile" />);
  expect(screen.getByTestId('profile').textContent).toBe('6:true');
  rerender(<PreviewScene sample={sample} view="tower" />);
  expect(screen.getByTestId('profile').textContent).toBe('8:false');
});
