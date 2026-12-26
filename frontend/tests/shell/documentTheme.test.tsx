import React from 'react';
import { expect, test } from 'vitest';
import { render } from '@testing-library/react';
import { ClassNames, type ClassNamesContent } from '@emotion/react';

import { DocumentTheme } from '@/design-system/theme/DocumentTheme';

function Example({ gap }: { gap: number }) {
  const renderBox = ({ css }: ClassNamesContent) => <div className={css({ padding: gap })} />;

  return <ClassNames>{renderBox}</ClassNames>;
}

test('hydrates in order and keeps using the document marker across client renders', () => {
  const marker = document.createElement('noscript');
  marker.setAttribute('data-n-css', 'initial');
  const tags = ['one', 'two'].map((name) => {
    const tag = document.createElement('style');
    tag.nonce = 'initial';
    tag.setAttribute('data-emotion', 'tea ' + name);
    return tag;
  });
  document.head.append(marker, ...tags);
  const view = (gap: number) => (
    <DocumentTheme nonce="ignored">
      <Example gap={gap} />
    </DocumentTheme>
  );
  const { rerender, unmount } = render(view(1));
  marker.setAttribute('data-n-css', 'later');
  rerender(view(2));
  const styles = [
    ...document.head.querySelectorAll<HTMLStyleElement>('style[data-emotion^="tea"]'),
  ];
  expect(styles.length).toBeGreaterThan(2);
  expect(styles.slice(0, 2)).toEqual(tags);
  expect(styles.every((style) => style.nonce === 'initial')).toBe(true);
  unmount();
  marker.remove();

  for (const style of styles) {
    style.remove();
  }
});
