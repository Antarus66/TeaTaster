import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, userEvent, within } from 'storybook/test';

import { Checkbox, Table, type TableProps } from '@/design-system';

import styles from '@/design-system/molecules/records/Table/Table.module.css';

const meta = {
  title: 'Molecules/Data table',
  component: Table,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

const columns = [
  { key: 'name', label: 'Member' },
  { key: 'plan', label: 'Plan' },
  { key: 'until', label: 'Until' },
  { key: 'status', label: 'Status' },
];
const rows = [
  {
    key: 'alex',
    heading: 'Alex Novak',
    cells: { plan: 'Tea Lover', until: 'Lifetime', status: 'Active' },
  },
  {
    key: 'olena',
    heading: 'Олена Коваль',
    cells: { plan: 'Tea Master', until: '30 June 2027', status: 'Active' },
  },
];
export const Records: Story = { args: { caption: 'Membership grants', columns, rows } };
function StateExample({ kind }: { kind: 'empty' | 'loading' | 'failure' | 'stale' }) {
  const { i18n } = useTranslation();
  const messages = {
    en: [
      'No grants found',
      'Loading grants',
      'Grants could not be loaded',
      'Changes were not saved. Refresh and try again.',
    ],
    ua: [
      'Доступ не знайдено',
      'Завантаження доступу',
      'Не вдалося завантажити доступ',
      'Зміни не збережено. Оновіть сторінку та спробуйте ще раз.',
    ],
    cs: [
      'Žádná oprávnění',
      'Načítání oprávnění',
      'Oprávnění se nepodařilo načíst',
      'Změny nebyly uloženy. Obnovte stránku a zkuste to znovu.',
    ],
  };
  const language = i18n.language === 'ua' ? 'ua' : i18n.language === 'cs' ? 'cs' : 'en';
  const index = { empty: 0, loading: 1, failure: 2, stale: 3 }[kind];
  return (
    <>
      <Table
        caption={
          language === 'ua'
            ? 'Наданий доступ'
            : language === 'cs'
              ? 'Členská oprávnění'
              : 'Membership grants'
        }
        columns={columns}
        rows={kind === 'stale' ? rows : []}
      />
      <p role={index > 1 ? 'alert' : 'status'}>{messages[language][index]}</p>
    </>
  );
}
export const Empty: Story = {
  args: { caption: 'Membership grants', columns, rows: [] },
  render: () => <StateExample kind="empty" />,
};
export const Loading: Story = {
  args: { caption: 'Membership grants', columns, rows: [] },
  render: () => <StateExample kind="loading" />,
};
export const Failure: Story = {
  args: { caption: 'Membership grants', columns, rows: [] },
  render: () => <StateExample kind="failure" />,
};
export const StaleSave: Story = {
  args: { caption: 'Membership grants', columns, rows },
  render: () => <StateExample kind="stale" />,
};

function Matrix() {
  const { i18n } = useTranslation();
  const language = i18n.language;
  const copy =
    language === 'ua'
      ? [
          'Переваги планів',
          'Функція',
          'Безкоштовний',
          'Поціновувач чаю',
          'Майстер чаю',
          'Преміальні кола',
          'Довга назва додаткової функції',
        ]
      : language === 'cs'
        ? [
            'Výhody plánů',
            'Funkce',
            'Zdarma',
            'Milovník čaje',
            'Mistr čaje',
            'Prémiová kola',
            'Dlouhý název další funkce',
          ]
        : [
            'Plan benefits',
            'Feature',
            'Free',
            'Tea Lover',
            'Tea Master',
            'Premium wheels',
            'A long name for another feature',
          ];
  const [values, setValues] = useState<Record<string, boolean>>({ '0-1': true, '0-2': true });
  const plans = copy.slice(2, 5);
  function update(event: ChangeEvent<HTMLInputElement>) {
    const { value, checked } = event.target;
    setValues((current) => ({ ...current, [value]: checked }));
  }
  const matrixColumns = [
    { key: 'feature', label: copy[1] },
    ...plans.map((label, index) => ({ key: String(index), label })),
  ];
  const matrixRows: TableProps['rows'] = copy.slice(5).map((feature, row) => ({
    key: feature,
    heading: feature,
    cells: Object.fromEntries(
      plans.map((plan, index) => {
        const value = `${row}-${index}`;
        return [
          String(index),
          <label className={styles.target} key={value}>
            <Checkbox
              aria-label={`${feature} · ${plan}`}
              value={value}
              checked={values[value] ?? false}
              onChange={update}
            />
          </label>,
        ];
      }),
    ),
  }));
  return <Table caption={copy[0]} columns={matrixColumns} rows={matrixRows} stickyFirstColumn />;
}

export const FeatureMatrix: Story = {
  args: { caption: 'Plan benefits', columns: [], rows: [] },
  render: () => <Matrix />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole('region');
    region.focus();
    await expect(region).toHaveFocus();
    const checkbox = canvas.getAllByRole('checkbox')[0];
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
  },
};
