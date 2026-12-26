import '@/shared/i18n';
import React, { useState } from 'react';
import { expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import { TeaForm } from '@/design-system/organisms/TeaForm/TeaForm';
import { empty, fields } from '@/features/tasting/models/inlineTea';

test('minimal tea and optional metadata with validation feedback', () => {
  let data;

  function Form() {
    const [v, set] = useState(empty);
    data = fields(v);

    return (
      <TeaForm value={v} change={set} types={[{ id: 2, name: 'Black' }]} error="Invalid tea" />
    );
  }

  render(<Form />);
  expect(screen.getByRole('alert').textContent).toBe('Invalid tea');
  const enter = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  enter('Tea name', ' Keemun ');
  enter('Tea type', '2');
  expect(data).toEqual({ name: 'Keemun', type: 2, year: null, producer: '' });
  enter('Producer', 'Farm');
  enter('Harvest year', '2022');
  expect(data).toMatchObject({ producer: 'Farm', year: 2022 });
});
