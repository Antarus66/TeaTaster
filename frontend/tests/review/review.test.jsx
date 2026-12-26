import React from 'react';
import { expect, test } from 'vitest';
import { adapt } from '@/shared/models/tasting';
import { fireEvent, render, screen } from '@testing-library/react';

import { Result } from '@/design-system/organisms/Result/Result';
import '@/shared/i18n';

const leaf = { kind: 'leaf', id: 'a', en: 'Rose', ua: 'Троянда' };

test('earlier schema retains both names and unpicked leaves after reorganization', () => {
  const old = {
    revision: 1,
    id: 1,
    root: { children: [leaf, { ...leaf, id: 'b', en: 'Tea', ua: 'Чай' }] },
  };
  const next = {
    revision: 2,
    id: 2,
    root: {
      children: [
        {
          id: 'c',
          kind: 'category',
          en: 'Group',
          ua: 'Група',
          children: [{ ...leaf, en: 'Changed' }],
        },
      ],
    },
  };
  expect(adapt(next).leaves()[0].parent.id).toBe('c');
  expect(
    adapt(old)
      .leaves()
      .map((n) => n.label('ua')),
  ).toEqual(['Троянда', 'Чай']);
  expect(
    adapt(old)
      .leaves()
      .map((n) => n.name),
  ).toEqual(['Rose', 'Tea']);
  expect(adapt(null)).toBeNull();
});

test('filter gaps and hide numbered controls for untracked', () => {
  global.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  const wheel = {
    revision: 2,
    id: 2,
    root: { children: [leaf, { ...leaf, id: 'b', en: 'Tea' }] },
  };
  const result = {
    wheel,
    tracking: true,
    started_at: '2026-12-20T12:15:49Z',
    tea: { name: 'Example' },
    groups: [
      { number: 1, picks: ['a'] },
      { number: 3, picks: ['a', 'b'] },
    ],
  };
  const { rerender } = render(<Result result={result} />);
  expect(screen.getAllByText('Rose')).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'All infusions', pressed: true })).toBeTruthy();
  expect(screen.queryByText('Infusion 2')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /^Infusion 1\b/ }));
  expect(screen.getAllByText('Rose')).toHaveLength(2);
  expect(screen.getByRole('button', { name: /^Infusion 1\b/, pressed: true })).toBeTruthy();
  expect(screen.queryByText(/Brewing|No measurements|No readings/)).toBeNull();
  rerender(
    <Result
      result={{
        ...result,
        groups: [{ ...result.groups[0], temperature: 90, seconds: 30 }, result.groups[1]],
      }}
    />,
  );
  const measured = screen.getByRole('button', { name: /^Infusion 1/ });
  expect(measured.textContent).toMatch(/90 °C · .*30 s$/);
  expect(screen.getByRole('button', { name: /^Infusion 3/ }).textContent).not.toContain('·');
  expect(screen.queryByText('×')).toBeNull();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.queryByRole('combobox')).toBeNull();
  rerender(
    <Result
      result={{
        ...result,
        groups: [
          { ...result.groups[0], intensities: { a: 4 } },
          { ...result.groups[1], intensities: { a: 2 } },
        ],
      }}
    />,
  );
  const ratedRow = screen.getByRole('button', { name: /Infusion 3.*Rose · Intensity 2 of 5/ });
  fireEvent.click(screen.getByText('2'));
  expect(ratedRow.getAttribute('aria-pressed')).toBe('true');
  expect(ratedRow.querySelector('button,input,[tabindex]')).toBeNull();
  expect(screen.getByRole('button', { name: /Infusion 1.*Intensity 4 of 5/ })).toBeTruthy();
  expect(screen.queryByRole('slider')).toBeNull();
  rerender(
    <Result result={result} actions={<span>Secondary</span>} primary={<span>Primary</span>} />,
  );
  expect(screen.getAllByText('Primary')).toHaveLength(1);
  rerender(<Result result={result} actions="Secondary" />);
  expect(screen.queryByText('Primary')).toBeNull();
  expect(screen.getByText('Secondary')).toBeTruthy();
  rerender(
    <Result
      key="flat"
      result={{ ...result, tracking: false, groups: [{ picks: ['b'], volume: 150 }] }}
    />,
  );
  expect(screen.queryByText('All infusions')).toBeNull();
  expect(screen.getAllByText(/150 ml/)).toHaveLength(1);
  expect(screen.getByText('Tea')).toBeTruthy();
  rerender(<Result result={{ ...result, wheel: null }} />);
  expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
});
