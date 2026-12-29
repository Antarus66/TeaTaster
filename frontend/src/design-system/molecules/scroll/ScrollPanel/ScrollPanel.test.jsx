import React, { createRef } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { ScrollPanel } from '@/design-system/molecules/scroll/ScrollPanel/ScrollPanel';
import { Input } from '@/design-system';

afterEach(cleanup);

test('a single frame keeps the same named scroll region, field and focus when compact', () => {
  const ref = createRef();
  const panel = (compact) => (
    <ScrollPanel title="Деталі" compact={compact} hideTitle={compact} ref={ref}>
      <Input aria-label="Чай" />
    </ScrollPanel>
  );
  const { rerender, container } = render(panel(false));
  const region = screen.getByRole('region', { name: 'Деталі' });
  expect(ref.current).toBe(region);
  expect(container.childElementCount).toBe(1);
  expect(region.childElementCount).toBe(2);
  const input = screen.getByRole('textbox');
  input.focus();
  input.value = 'Spring Mist';
  rerender(panel(true));
  expect(screen.getByRole('region', { name: 'Деталі' })).toBe(region);
  expect(region.childElementCount).toBe(1);
  expect(document.activeElement).toBe(input);
  expect(input.value).toBe('Spring Mist');
});

test('appearance changes preserve the named region, ordered slots and focused field', () => {
  const panel = (appearance) => (
    <ScrollPanel title="Tea" appearance={appearance} toolbar="Before" footer="After">
      <Input aria-label="Notes" />
    </ScrollPanel>
  );
  const { rerender, container } = render(panel());
  const frame = container.firstElementChild;
  const region = screen.getByRole('region', { name: 'Tea' });
  const input = screen.getByRole('textbox');
  input.focus();
  input.value = 'Mist';
  expect(frame.dataset.appearance).toBe('woven');

  for (const appearance of ['rolled-paper', 'pale-bamboo', 'celadon-silk', 'woven']) {
    rerender(panel(appearance));
    expect(frame.dataset.appearance).toBe(appearance);
    expect(screen.getByRole('region', { name: 'Tea' })).toBe(region);
    expect(region.textContent).toBe('TeaBeforeAfter');
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('Mist');
    expect(frame.lastElementChild.getAttribute('aria-hidden')).toBe('true');
  }
});
