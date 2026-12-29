import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, userEvent, within } from 'storybook/test';

import { ActivityCalendar } from '@/design-system/organisms/ActivityCalendar/ActivityCalendar';
import { Button } from '@/design-system/elements/actions/Button';
import { languageFor } from '@/shared/i18n/format';

const words = {
  en: [
    'History',
    'Previous month',
    'Next month',
    'This month',
    '5 tastings · 2 days',
    'No tastings',
    'Loading…',
    'Retry',
    'tastings',
  ],
  ua: [
    'Історія',
    'Попередній місяць',
    'Наступний місяць',
    'Цей місяць',
    '5 дегустацій · 2 дні',
    'Немає дегустацій',
    'Завантаження…',
    'Повторити',
    'дегустації',
  ],
  cs: [
    'Historie',
    'Předchozí měsíc',
    'Další měsíc',
    'Tento měsíc',
    '5 degustací · 2 dny',
    'Žádné degustace',
    'Načítání…',
    'Zkusit znovu',
    'degustace',
  ],
};

type State = 'ready' | 'loading' | 'failed' | 'empty' | 'selected';

function Example({ initial = 'ready' }: { initial?: State }) {
  const { i18n } = useTranslation();
  const { key, locale } = languageFor(i18n.language);
  const [name, previous, next, reset, total, empty, loading, retry, unit] = words[key];
  const [state, setState] = useState(initial);
  const [month, setMonth] = useState('2026-12');
  const [selected, select] = useState<string | undefined>(
    initial === 'selected' ? '2026-12-19' : undefined,
  );
  const ready = month === '2026-12' && (state === 'ready' || state === 'selected');
  const preview = (
    <div>
      17:10 Golden Buds
      <br />
      13:45 Iron Goddess
      <br />
      08:30 White Peony
      <br />
      07:00 Silver Needle
    </div>
  );
  const days = new Map([
    ['2026-12-19', { count: 4, label: '19.12.2026, 4 ' + unit, preview }],
    ['2026-12-29', { count: 1, label: '29.12.2026, Spring Mist', preview: '12:00 Spring Mist' }],
  ]);
  const reload = () => setState('ready');
  function change(value: string) {
    setMonth(value);
    select(undefined);
  }
  const pick = (value: string) => select(value === selected ? undefined : value);
  const summary =
    state === 'failed' ? (
      <Button onClick={reload}>{retry}</Button>
    ) : state === 'loading' ? (
      loading
    ) : ready ? (
      total
    ) : (
      empty
    );
  return (
    <div style={{ maxWidth: 340 }}>
      <ActivityCalendar
        labels={{ name, previous, next, reset }}
        today="2026-12-29"
        month={month}
        locale={locale}
        selected={selected}
        summary={summary}
        days={ready ? days : new Map()}
        onMonth={change}
        onPick={pick}
      />
    </div>
  );
}

const meta = { title: 'Organisms/Activity calendar', component: Example } satisfies Meta<
  typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Month: Story = {};
export const Selected: Story = { args: { initial: 'selected' } };
export const Empty: Story = { args: { initial: 'empty' } };
export const Loading: Story = { args: { initial: 'loading' } };
export const Retry: Story = { args: { initial: 'failed' } };
export const Preview: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: /19.12.2026/ });
    await userEvent.hover(button);
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole('tooltip'),
    ).toHaveTextContent('Golden Buds');
  },
};
