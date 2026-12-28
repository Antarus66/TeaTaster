import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import '@/shared/i18n';
import { LegalFooter, LegalLinks } from '@/design-system';
import { isNoticeRoute, notice, noticeKinds } from '@/shared/models/notices';

afterEach(cleanup);

test('notices keep immutable URLs for known languages only', () => {
  for (const kind of noticeKinds) {
    expect(isNoticeRoute('/' + kind)).toBe(true);

    for (const locale of ['en', 'ua', 'cs']) {
      const row = notice(kind, locale, '1.0.0');
      expect(row?.text).toBeTruthy();
      expect(row?.path).toBe(
        '/' + kind + '?lang=' + (locale === 'ua' ? 'uk' : locale) + '&version=1.0.0',
      );
      expect(notice(kind, locale, 'missing')).toBeUndefined();
    }
  }

  expect(notice('terms', 'unknown')).toBeUndefined();
  expect(isNoticeRoute('/share/token')).toBe(false);
});

test.each(['drawer', 'panel'] as const)(
  '%s legal links preserve document identity and focus',
  async (layout) => {
    render(<LegalLinks layout={layout} locale="ua" version="1.0.0" />);
    const links = screen.getAllByRole('link');
    const paths = ['legal', 'privacy', 'terms', 'cookies'].map(
      (kind) => '/' + kind + '?lang=uk&version=1.0.0',
    );
    expect(links.map((link) => link.getAttribute('href'))).toEqual(paths);

    const terms = links[2];
    terms.focus();
    fireEvent.click(terms);
    const article = screen.getByRole('article');
    expect(article.lang).toBe('uk');
    expect(article.textContent).toContain('v1.0.0');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.activeElement).toBe(terms);
  },
);

test('default links and public footers keep all documents while attribution alone omits them', () => {
  const { rerender } = render(<LegalLinks />);
  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
    'Operator',
    'Privacy',
    'Terms of use',
    'Cookies',
  ]);
  rerender(<LegalFooter />);
  expect(screen.getAllByRole('link')).toHaveLength(4);
  rerender(<LegalFooter shared />);
  expect(screen.getAllByRole('link')).toHaveLength(4);
  expect(screen.getByText(/Anyone with the link/)).toBeTruthy();
  rerender(<LegalFooter attributionOnly />);
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.getByText(/Third-party and user rights/)).toBeTruthy();
});
