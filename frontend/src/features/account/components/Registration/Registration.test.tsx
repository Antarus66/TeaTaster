import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import i18n from '@/shared/i18n';
import { notice } from '@/shared/models/notices';
import { Registration } from '@/features/account/components/Registration/Registration';

const version = notice('terms', 'en')?.version;

function actions() {
  return { onAgree: vi.fn(), onLeave: vi.fn(), onRetry: vi.fn() };
}

afterEach(async () => {
  cleanup();
  await i18n.changeLanguage('en');
  vi.unstubAllGlobals();
});

test.each([
  ['registration', 'Create account', 'Cancel'],
  ['required', 'Accept terms', 'Continue without accepting'],
] as const)('only explicit agreement submits %s', (mode, primary, secondary) => {
  const handlers = actions();
  render(<Registration {...handlers} mode={mode} stage="unchecked" version={version} />);
  const agree = screen.getByRole('button', { name: primary });
  const choice = screen.getByRole('checkbox', { checked: false });
  expect(agree.hasAttribute('disabled')).toBe(true);
  fireEvent.click(agree);
  fireEvent.click(choice);
  expect(agree.hasAttribute('disabled')).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: secondary }));
  expect(handlers.onLeave).toHaveBeenCalledOnce();
  expect(handlers.onAgree).not.toHaveBeenCalled();
  fireEvent.click(agree);
  expect(handlers.onAgree).toHaveBeenCalledOnce();
});

test('reading a reviewed release restores focus and keeps the current choice', async () => {
  const handlers = actions();
  render(<Registration {...handlers} mode="required" stage="unchecked" version={version} />);
  expect(screen.getAllByRole('link')).toHaveLength(4);
  expect(screen.getAllByRole('contentinfo')).toHaveLength(1);
  fireEvent.click(screen.getByRole('checkbox'));
  const link = screen.getByRole('link', { name: 'Terms of use' });
  expect(link.getAttribute('href')).toBe(notice('terms', 'en')?.path);
  link.focus();
  fireEvent.click(link);
  const reader = await screen.findByRole('dialog');
  expect(reader.textContent).toContain('v' + version);
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(document.activeElement).toBe(link);
  expect(screen.getByRole('checkbox', { checked: true })).toBeTruthy();
  expect(handlers.onAgree).not.toHaveBeenCalled();
  expect(handlers.onLeave).not.toHaveBeenCalled();
});

test('language, release and stale responses each require a new choice', async () => {
  const handlers = actions();
  const view = (release: string | undefined, stage: 'unchecked' | 'stale' = 'unchecked') => (
    <Registration {...handlers} mode="required" version={release} stage={stage} />
  );
  const { rerender } = render(view(version));
  fireEvent.click(screen.getByRole('checkbox'));

  await act(async () => {
    await i18n.changeLanguage('ua');
  });
  const terms = screen.getByRole('link', { name: i18n.t('notices.terms') });
  expect(terms.getAttribute('href')).toBe(notice('terms', 'ua')?.path);
  fireEvent.click(screen.getByRole('checkbox', { checked: false }));
  rerender(view('1.0.0'));
  expect(terms.getAttribute('href')).toBe(notice('terms', 'ua', '1.0.0')?.path);
  fireEvent.click(screen.getByRole('checkbox', { checked: false }));
  rerender(view('1.0.0', 'stale'));
  expect(screen.getByRole('alert').textContent).toContain(i18n.t('registration.stale'));
  expect(screen.getByRole('checkbox', { checked: false })).toBeTruthy();
  expect(
    screen.getByRole('button', { name: i18n.t('registration.accept') }).hasAttribute('disabled'),
  ).toBe(true);
  expect(handlers.onAgree).not.toHaveBeenCalled();
});

test.each(['submitting', 'submitted', 'cancelling'] as const)(
  '%s prevents repeated decisions',
  (stage) => {
    const handlers = actions();
    render(<Registration {...handlers} mode="registration" stage={stage} version={version} />);
    expect(
      screen.getByRole('checkbox', { checked: stage !== 'cancelling' }).hasAttribute('disabled'),
    ).toBe(true);

    for (const button of screen.getAllByRole('button')) {
      expect(button.hasAttribute('disabled')).toBe(true);
      fireEvent.click(button);
    }

    expect(handlers.onAgree).not.toHaveBeenCalled();
    expect(handlers.onLeave).not.toHaveBeenCalled();

    if (stage === 'submitted') {
      expect(screen.getByRole('status').textContent).toBe(i18n.t('registration.submitted'));
    }
  },
);

test.each([undefined, '999.0.0', version])(
  'unverified review of %s offers retry and leaves without accepting',
  (release) => {
    const handlers = actions();
    const stage = release === version ? 'unavailable' : 'unchecked';
    const { rerender } = render(
      <Registration {...handlers} mode="required" stage={stage} version={release} />,
    );
    expect(screen.getByRole('alert').textContent).toBe(i18n.t('registration.unavailable'));

    if (release !== version) expect(screen.queryByText(/^Version /)).toBeNull();

    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Accept terms' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Continue without accepting' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(handlers.onRetry).toHaveBeenCalledOnce();
    rerender(<Registration {...handlers} mode="required" stage="unchecked" version={version} />);
    expect(screen.getByRole('checkbox', { checked: false })).toBeTruthy();
    expect(handlers.onAgree).not.toHaveBeenCalled();
  },
);

test('Close only returns from informational review without recording or dismissing anything', () => {
  const handlers = actions();
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  render(<Registration {...handlers} mode="notice" stage="unchecked" version={version} />);
  expect(screen.getByText(i18n.t('registration.notice'))).toBeTruthy();
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(screen.getAllByRole('button')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(handlers.onLeave).toHaveBeenCalledOnce();
  expect(handlers.onAgree).not.toHaveBeenCalled();
  expect(handlers.onRetry).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
});
