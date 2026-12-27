import { expect, test } from 'vitest';
import { isNoticeRoute, notice, noticeKinds } from '@/shared/models/notices';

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
