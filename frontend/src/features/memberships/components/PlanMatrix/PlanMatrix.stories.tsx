import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { PlanMatrix, type PlanMatrixProps } from '@/features/memberships';

function Example(props: PlanMatrixProps) {
  const [features, setFeatures] = useState(props.features);
  const [saved, setSaved] = useState(props.features);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  function change(feature: string, plan: string, checked: boolean) {
    setFeatures((current) =>
      current.map((row) =>
        row.key === feature ? { ...row, enabled: { ...row.enabled, [plan]: checked } } : row,
      ),
    );
    setMessage('');
  }
  function save() {
    setSaved(features);
    setMessage('Saved');
  }
  function discard() {
    setFeatures(saved);
    setMessage('');
  }
  return (
    <PlanMatrix
      {...props}
      features={features}
      query={query}
      dirty={features !== saved}
      change={change}
      search={setQuery}
      save={save}
      discard={discard}
      message={message}
    />
  );
}
const noop = () => {};
const meta = {
  title: 'Pages/Membership plans',
  component: Example,
  args: {
    caption: 'Plan benefits',
    featureLabel: 'Feature',
    searchLabel: 'Find a feature',
    saveLabel: 'Save changes',
    discardLabel: 'Discard changes',
    emptyLabel: 'No matching features',
    query: '',
    plans: [
      { key: 'free', label: 'Free' },
      { key: 'lover', label: 'Tea Lover' },
      { key: 'master', label: 'Tea Master' },
    ],
    features: [
      {
        key: 'wheels',
        label: 'Premium wheels',
        enabled: { free: false, lover: true, master: true },
      },
      {
        key: 'future',
        label: 'Example future feature',
        enabled: { free: false, lover: false, master: true },
      },
    ],
    dirty: false,
    busy: false,
    search: noop,
    change: noop,
    save: noop,
    discard: noop,
  },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Matrix: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const check = canvas.getByRole('checkbox', { name: 'Premium wheels · Free' });
    await userEvent.click(check);
    await expect(check).toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Saved');
  },
};
export const Phone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  args: {
    caption: 'Переваги планів',
    featureLabel: 'Функція',
    searchLabel: 'Знайти функцію',
    saveLabel: 'Зберегти зміни',
    discardLabel: 'Скасувати зміни',
    emptyLabel: 'Функцій не знайдено',
    plans: [
      { key: 'free', label: 'Безкоштовний' },
      { key: 'lover', label: 'Поціновувач чаю' },
      { key: 'master', label: 'Майстер чаю' },
    ],
    features: [
      {
        key: 'wheels',
        label: 'Преміальні кола',
        enabled: { free: false, lover: true, master: true },
      },
    ],
  },
};

export const SearchableFeatures: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Find a feature' });
    await userEvent.type(input, 'future');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(canvas.queryByText('Premium wheels')).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Clear selection' }));
    await expect(canvas.getByText('Premium wheels')).toBeVisible();
  },
};
