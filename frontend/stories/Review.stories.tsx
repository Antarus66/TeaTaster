import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { useTranslation } from 'react-i18next';
import { Result, type Display } from '../components/Result';
import { Button, Heading } from '../design-system';
import { comparison } from './springMist';
import { historicalWheel as wheel, selected } from './historicalWheel';
const spring: Display = {
  ...comparison,
  wheel,
  notes: 'Citrus on the first pour. A clean, lingering finish.',
  groups: [
    { number: 1, picks: ['0', '1'], temperature: 85, volume: 150, weight: 4, seconds: 30 },
    { number: 2, picks: ['0', '2'] },
  ],
};

function Review({ result, shared }: { result: Display; shared?: boolean }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <header className="bar">
        <Heading size="brand" className="brand">
          Tea Taster
        </Heading>
        <Button
          aria-label={i18n.language.toUpperCase() + ' · ' + t('navbar.change-language')}
          onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'ua' : 'en')}
        >
          {i18n.language.toUpperCase()}
        </Button>
      </header>
      <Result
        result={result}
        actions={
          shared ? null : (
            <>
              {['again', 'editDetails', 'moveTrash', 'share'].map((key) => (
                <Button key={key}>{t('ui.' + key)}</Button>
              ))}
            </>
          )
        }
      />
    </>
  );
}

const meta = {
  title: 'Pages/Review',
  component: Review,
  parameters: { layout: 'fullscreen' },
  args: { result: spring },
} satisfies Meta<typeof Review>;
export default meta;
type Story = StoryObj<typeof meta>;

function verify(index: number, ids: string[]): Story['play'] {
  return async ({ canvasElement }) => {
    const cards = canvasElement.querySelectorAll('button[aria-pressed]');
    if (index) await userEvent.click(cards[index]);
    await waitFor(async () => {
      const details = canvasElement.querySelector('[aria-controls][aria-expanded]');
      const rows = canvasElement.ownerDocument.getElementById(
        details!.getAttribute('aria-controls')!,
      );
      await expect(rows).not.toHaveTextContent('85 °C');
      if (ids.length < 4) await expect(cards[1]).toHaveTextContent('85 °C');
      await expect(cards[2]).not.toHaveTextContent('85 °C');
      await expect(cards[0].children).toHaveLength(1);
      await expect(cards[index]).toHaveAttribute('aria-pressed', 'true');
      const highlighted = canvasElement.querySelectorAll('[data-selected=true]');
      await expect(Array.from(highlighted, (el) => el.getAttribute('data-id')).sort()).toEqual(
        [...ids].sort(),
      );
      await expect(canvasElement.querySelectorAll('[data-ring]')).toHaveLength(142);
      await expect(canvasElement.querySelectorAll('textPath')).toHaveLength(36);
    });
  };
}
export const OneInfusion: Story = { play: verify(2, ['0', '2']) };
export const AllInfusions: Story = { play: verify(0, ['0', '1', '2']) };
export const SameTea: Story = {
  args: { result: { ...comparison, wheel } },
  play: verify(
    0,
    selected.map((_, i) => String(i)),
  ),
};
export const Public: Story = { args: { shared: true } };
export const Untracked: Story = {
  args: {
    result: { ...spring, tracking: false, groups: [{ picks: ['0', '1', '2'], seconds: 30 }] },
  },
};
export const Partial: Story = {
  args: {
    result: {
      ...spring,
      rating: null,
      notes: '',
      groups: [spring.groups[0], { number: 3, picks: ['0'], weight: 4 }],
    },
  },
};
export const MissingWheel: Story = {
  args: { result: { ...spring, wheel: { ...wheel, revision: 0 } } },
};
export const Narrow: Story = { globals: { viewport: { value: 'phone', isRotated: false } } };
export const NoMeasurements: Story = { args: { result: { ...comparison, wheel } } };
export const PublicPartial: Story = { args: { ...Partial.args, shared: true } };

export const SavedInfusions: Story = {
  args: {
    result: {
      ...comparison,
      wheel,
      groups: comparison.groups.map((g, i) => ({
        ...g,
        ...(i === 0
          ? { temperature: 90, volume: 150, weight: 5, seconds: 30 }
          : i === 2
            ? { temperature: 95, seconds: 45 }
            : {}),
      })),
    },
  },
};

export const LongSharedTitle: Story = {
  args: {
    shared: true,
    result: {
      ...spring,
      tea: { ...spring.tea, name: 'Spring Mist · Весняний туман із гірської чайної плантації' },
    },
  },
  globals: { viewport: { value: 'phone' } },
};
