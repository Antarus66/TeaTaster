import React from 'react';
import { categoryLabel, lowerHalf } from '@/design-system/organisms/AromaCircle/labels';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { adapt } from '@/shared/models/tasting';
import '@/shared/i18n';
import { render } from '@testing-library/react';
import { expect, test } from 'vitest';

import { ArcLabel } from '@/design-system/molecules/selections/ArcLabel/ArcLabel';

test('independent arc references preserve centered text order across locale changes', () => {
  const pair = (label) =>
    [false, true].map((reverse) => (
      <svg key={String(reverse)}>
        <ArcLabel label={label} radius={100} reverse={reverse} length={90} size={16} weight={500} />
      </svg>
    ));
  const { container, rerender } = render(pair('Flowers'));
  const guides = [...container.querySelectorAll('path')];
  expect(guides[0].id).not.toBe(guides[1].id);
  expect(guides.map((g) => g.getAttribute('d'))).toEqual([
    'M-100,0 A100,100 0 0 1 100,0',
    'M100,0 A100,100 0 0 0 -100,0',
  ]);
  rerender(pair('Квіти'));
  container.querySelectorAll('text').forEach((text, i) => {
    expect(text.textContent).toBe('Квіти');
    expect(text.getAttribute('text-anchor')).toBe('middle');
    expect(text.firstElementChild.getAttribute('startOffset')).toBe('50%');
    expect(text.firstElementChild.getAttribute('href')).toBe('#' + guides[i].id);
  });
});

test('only lower midpoints reverse and nested captions use their own band', () => {
  expect([89, 90, 91, 269, 270, 271].map(lowerHalf)).toEqual([
    false,
    false,
    true,
    true,
    false,
    false,
  ]);
  const family = categoryLabel(450, 530, 10, 0, 'Vegetables');
  expect(family).toMatchObject({ size: 28, weight: 400 });
  expect(family.length).toBeCloseTo(((490 * Math.PI) / 18) * 0.88);
  const subgroup = categoryLabel(530, 597.5, 20, 1, 'Raw');
  expect(subgroup).toMatchObject({ radius: 563.75, size: 18, weight: 400 });
  expect(subgroup.length).toBeCloseTo(51.3);
  expect(categoryLabel(597.5, 665, 20, 2, 'Raw')).toMatchObject({
    radius: 631.25,
    size: 18,
    weight: 400,
  });
});

test('saved labels use the original hierarchy and colors', () => {
  const tree = adapt({
    revision: 1,
    id: 8,
    root: {
      children: [
        {
          kind: 'category',
          id: 'group',
          en: 'Garden',
          ua: 'Сад',
          color: '#71936a',
          children: [{ kind: 'leaf', id: 'rose', en: 'Rose', ua: 'Троянда' }],
        },
      ],
    },
  });
  const { container } = render(<AromaCircle width={358} aromaTree={tree} />);
  expect(container.querySelectorAll('textPath')).toHaveLength(1);
  expect(container.querySelector('[data-category] text').getAttribute('font-weight')).toBe('400');
  expect(container.querySelector('textPath').textContent).toBe('Garden');
  expect(container.querySelector('[data-category] > path').getAttribute('fill')).toBe('#71936a');
  expect(container.querySelector('[data-ring]').getAttribute('role')).toBe('img');
});
