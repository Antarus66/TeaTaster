import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, waitFor } from 'storybook/test';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { useState } from 'react';
import { useSquare } from '@/shared/hooks';
import type { Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

const recorded = ['sample-2-8', 'sample-3-9', 'light-honey'];

type Props = { width?: number; empty?: boolean; review?: boolean };

function PaperWheel({ width = 836, empty, review }: Props) {
  const { ref, size } = useSquare();
  const [selected, select] = useState(empty ? [] : recorded);
  const [values, rate] = useState<Record<string, Intensity>>({});

  function toggle({ id }: Aroma) {
    select((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  }

  function change(id: string, value?: Intensity) {
    const next = { ...values };

    if (value) next[id] = value;
    else delete next[id];

    rate(next);
  }

  const controls = {
    selected,
    onPick: review ? undefined : toggle,
    intensity: review ? undefined : { values, change },
  };

  return (
    <AppearanceContext.Provider value={{ style: 'cloudy-mountains' }}>
      <FlowingProvider width={size}>
        <div ref={ref} style={{ width, maxWidth: 'calc(100vw - 32px)', aspectRatio: '1' }}>
          {size > 0 && (
            <AromaCircle
              face="cloudy-mountains"
              width={size}
              aromaTree={flowingTree}
              {...controls}
            />
          )}
        </div>
        <FamilyBrowser tree={flowingTree} {...controls} />
      </FlowingProvider>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Organisms/Aroma circle/Cloudy Mountains',
  component: PaperWheel,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PaperWheel>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };

const inspect: Story['play'] = async ({ canvasElement, canvas }) => {
  await canvas.findAllByRole('button');
  const group = canvasElement.querySelector<SVGGElement>('[data-id="group-3-0"]');

  if (!group) throw Error('Missing Citrus');

  if (canvasElement.querySelector('[data-tier=note]')) {
    await expect(group).toHaveAttribute('role', 'img');
    await fireEvent.click(group);
    await expect(canvasElement.querySelector('[data-family-browser]')).toBeNull();
    canvasElement.querySelector<SVGGElement>('[data-tier=note]')?.focus();
    return;
  }

  group.focus();
  await fireEvent.keyDown(group, { key: 'Enter' });
  await expect(group).toHaveAttribute('aria-pressed', 'true');
};

export const Empty: Story = { args: { empty: true } };
export const Overview: Story = {};
export const Focused: Story = { args: { width: 621 }, play: inspect };
export const Compact: Story = { args: { width: 620 } };
export const Phone: Story = { args: { width: 352 }, globals: phone };
export const ReadOnly: Story = {
  args: { width: 540, review: true },
  globals: { locale: 'cs' },
  play: inspect,
};
export const Lemon: Story = {
  play: async (context) => {
    await inspect(context);
    const lemon = context.canvasElement.querySelector('[data-id="lemon"]');

    if (!lemon) throw Error('Missing Lemon');

    await fireEvent.click(lemon);
    await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  },
};
export const PhoneLemon: Story = {
  args: { width: 352 },
  globals: phone,
  play: async (context) => {
    await inspect(context);
    const lemon = await context.canvas.findByRole('button', { name: 'Лимон' });
    await context.userEvent.click(lemon);
    await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  },
};
export const MissingLandscape: Story = {
  play: async ({ canvas, canvasElement }) => {
    await canvas.findAllByRole('button');
    const painting = canvasElement.querySelector('image');

    if (!painting) throw Error('Missing illustration');

    await fireEvent.error(painting);
    await waitFor(async () => expect(canvasElement.querySelector('image')).toBeNull());
    await expect(canvasElement.querySelectorAll('[data-tier=family]')).toHaveLength(16);
  },
};
