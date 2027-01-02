import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { SearchableSelect } from '@/design-system';

const meta = {
  title: 'Atoms/Searchable select',
  component: SearchableSelect,
  args: {
    label: 'Find a feature',
    emptyLabel: 'No matching features',
    options: ['Premium wheels', 'Custom themes', 'Extended history'],
    value: '',
    onChange: () => {},
  },
  render: function Example(args) {
    const [value, setValue] = useState(args.value);
    return <SearchableSelect {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof SearchableSelect>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const UkrainianPhone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  args: {
    label: 'Знайти функцію',
    emptyLabel: 'Функцій не знайдено',
    options: ['Преміальні кола', 'Власні теми'],
    value: 'Преміальні кола',
  },
};
