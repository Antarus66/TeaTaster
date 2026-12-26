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
