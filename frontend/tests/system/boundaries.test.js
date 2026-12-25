import { expect, test } from 'vitest';

import { violations } from '../../verification/boundaries.mjs';
import { boards } from '../../verification/boards.mjs';

test('reference states have distinct IDs and sizes', () => {
  expect(new Set(boards.map((b) => b.name)).size).toBe(19);
  expect(boards.filter((b) => b.viewport.width === 390)).toHaveLength(4);
  expect(boards.filter((b) => b.locale === 'ua').map((b) => b.id)).toEqual([13, 18]);
});

test('detects unthemed controls, inline paint, imported vendors and CSS fallbacks', () => {
  expect(
    violations(
      'pages/x.tsx',
      `import X from '@mui/material/Button'; const x=<button style={{color:'red'}}><path fill="#aaa"/></button>`,
    ),
  ).toHaveLength(4);
  expect(
    violations('styles/x.css', 'p{font:12px Arial;color:var(--tt-color-ink,#aaa)}'),
  ).toHaveLength(2);
  expect(violations('components/x.tsx', 'const x=<Chip color={item.color}/>')).toEqual([]);
  expect(
    violations('styles/x.css', 'p{font-family:var(--tt-font-body);stroke:currentColor}'),
  ).toEqual([]);
});
