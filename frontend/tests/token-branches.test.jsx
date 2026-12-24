import React from 'react';
import { test, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { useTheme } from '@mui/material/styles';
import { tokens } from '@/design-system/tokens';
import App from '../pages/_app';
import { AromaTree } from '@/domain/wheel';

vi.mock('@/features/account', () => ({
  useSession:()=>({user:null}),
  SessionProvider: ({ children }) => <section data-session>{children}</section>,
}));
vi.mock('@/features/tasting', () => ({
  draftCleanup: {},
  Drafts: ({ children }) => <div data-drafts>{children}</div>,
}));
vi.mock('../components/Layout', () => ({
  default: ({ children }) => <main>{children}</main>,
}));
test('public server render shares theme without mounting session or draft providers', () => {
  function Sample() {
    return <span>{useTheme().palette.background.default}</span>;
  }
  const markup = (pathname) =>
    renderToStaticMarkup(
      <App router={{ pathname }} Component={Sample} pageProps={{}} />,
    );
  const shared = markup('/share/[token]');
  expect(shared).toContain(tokens.color.paper);
  expect(shared).not.toMatch(/data-session|data-drafts/);
  expect(markup('/')).toMatch(/data-session.*data-drafts/);
  expect(markup('/')).toContain(tokens.color.paper);
});
test('historical backgrounds still come from the original wheel', () => {
  const colors = (color) =>
    new AromaTree({
      children: [
        {
          kind: 'category',
          color,
          children: [
            { kind: 'leaf', id: 'a' },
            { kind: 'leaf', id: 'b', color: 'pink' },
          ],
        },
        { kind: 'leaf', id: 'c' },
      ],
    })
      .leaves()
      .map((leaf) => leaf.getColor());
  expect(colors('blue')).toEqual(['blue', 'pink', 'white']);
  expect(colors('lime')).toEqual(['lime', 'pink', 'white']);
});
