import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, within } from 'storybook/test';

import { Heading, ListingLayout } from '@/design-system';

import HistoryFilters, {
  type Filters,
} from '@/features/history/components/HistoryFilters/HistoryFilters';

function Fixture({ initial }: { initial: Filters }) {
  const { t } = useTranslation();
  const [query, apply] = useState(initial);

  return (
    <ListingLayout>
      <Heading level={1}>{t('ui.tastings')}</Heading>
      <HistoryFilters
        query={query}
        onApply={apply}
        types={[{ id: 2, name: 'Oolong' }]}
        data={{
          results: [],
          total: 0,
          aromas: [
            { id: 'rose', cs: 'Růže', en: 'Rose', ua: 'Троянда' },
            { id: 'taste-bitter', cs: 'Hořký', en: 'Bitter', ua: 'Гіркий' },
          ],
        }}
      />
    </ListingLayout>
  );
}

const meta = {
  title: 'Organisms/HistoryFilters',
  component: Fixture,
  args: { initial: {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Fixture>;

export default meta;
type Story = StoryObj<typeof Fixture>;

const open: Story['play'] = async ({ canvasElement }) => {
  const trigger = within(canvasElement).getByRole('button', {
    expanded: false,
    name: /Filters|Фільтри|Filtry/,
  });
  await expect(trigger.querySelector('svg')).toBeTruthy();
  fireEvent.click(trigger);
};

export const Board11: Story = {
  args: { initial: { type: '2', start: '2025-01-01' } },
  globals: { viewport: { value: 'desktop' } },
  play: open,
};

export const Board15: Story = { globals: { viewport: { value: 'phone' } }, play: open };
export const Applied: Story = { args: { initial: { type: '2', rating: '4' } } };

export const RemoveOne: Story = {
  ...Applied,
  play: async ({ canvas }) => {
    const type = canvas.getByRole('button', {
      name: /^((Remove Type|Прибрати Тип) · Oolong|Odebrat položku „Druh · Oolong“)$/,
    });
    await expect(type).toHaveAccessibleName(type.title);
    fireEvent.click(canvas.getByText(/^(Type|Тип|Druh) · Oolong$/));
    await expect(type).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: / · 4“?$/ })).toBeVisible();
    await expect(canvas.getByRole('button', { expanded: false })).toHaveFocus();
  },
};

export const CzechSensoryFilter: Story = {
  globals: { locale: 'cs' },
  args: { initial: { aroma: 'taste-bitter' } },
  play: open,
};

export const Overflow: Story = {
  args: {
    initial: {
      name: 'Spring high mountain tea',
      producer: 'Alishan Tea Garden',
      type: '2',
      rating: '4',
      aroma: 'rose',
      start: '2025-01-01',
      end: '2025-07-12',
    },
  },
};

export const Pending: Story = {
  ...Applied,
  play: async (ctx) => {
    await open(ctx);
    const doc = ctx.canvasElement.ownerDocument;
    const form = await within(doc.body).findByRole('form');
    fireEvent.change(form.querySelector('[name=name]')!, { target: { value: 'Ali Shan' } });
  },
};

export const InvalidDates: Story = {
  play: async (ctx) => {
    await open(ctx);
    const form = await within(ctx.canvasElement.ownerDocument.body).findByRole('form');

    for (const [key, value] of [
      ['start', '2025-05-01'],
      ['end', '2025-04-04'],
    ]) {
      fireEvent.change(form.querySelector('[name=' + key + ']')!, { target: { value } });
    }

    fireEvent.submit(form);
  },
};
