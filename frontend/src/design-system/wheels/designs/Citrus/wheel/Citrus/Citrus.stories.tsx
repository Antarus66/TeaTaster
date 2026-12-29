import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, waitFor } from 'storybook/test';
import { useState } from 'react';
import { useSquare } from '@/shared/hooks';
import type { Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

type Example = { compact?: boolean; empty?: boolean; review?: boolean };
function CitrusWheel({ compact, empty, review }: Example) {
  const { ref, size } = useSquare();
  const [selected, select] = useState(empty ? [] : ['lemon', 'jasmine']);
  const [values, rate] = useState<Record<string, Intensity>>(empty ? {} : { lemon: 4 });

  function pick({ id }: Aroma) {
    select((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  function change(id: string, value?: Intensity) {
    const next = { ...values };

    if (value) next[id] = value;
    else delete next[id];

    rate(next);

    if (!selected.includes(id)) select([...selected, id]);
  }

  const controls = {
    selected,
    onPick: review ? undefined : pick,
    intensity: review ? undefined : { values, change },
  };

  return (
    <AppearanceContext.Provider value={{ style: 'citrus' }}>
      <FlowingProvider width={size}>
        <div style={{ width: compact ? 358 : 790, maxWidth: 'calc(100vw - 32px)' }}>
          <div ref={ref} style={{ width: '100%', aspectRatio: '1' }}>
            {size > 0 && <AromaCircle width={size} aromaTree={flowingTree} {...controls} />}
          </div>
          <FamilyBrowser tree={flowingTree} {...controls} />
        </div>
      </FlowingProvider>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Organisms/Aroma circle/Citrus',
  component: CitrusWheel,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof CitrusWheel>;
export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };

const inspect: Story['play'] = async ({ canvasElement, canvas }) => {
  await waitFor(() => expect(canvasElement.querySelector('[data-tier=group]')).toBeVisible());
  const group = canvasElement.querySelector<SVGGElement>('[data-id="group-3-0"]');

  if (!group) throw Error('Missing Citrus subgroup');

  group.focus();
  await fireEvent.keyDown(group, { key: 'Enter' });
  await expect(canvas.queryByRole('combobox')).toBeNull();

  if (canvasElement.querySelector('[data-tier=note]')) {
    await expect(group).not.toHaveAttribute('tabindex');
    await expect(canvasElement.querySelector('[data-family-browser]')).toBeNull();
  } else {
    await expect(group).toHaveAttribute('aria-pressed', 'true');
    await expect(canvasElement.querySelector('[data-family-browser]')).toBeVisible();
  }
};

export const Empty: Story = { args: { empty: true } };
export const LemonAndJasmine: Story = {};
export const Inspection: Story = { play: inspect };
export const Phone: Story = { args: { compact: true, empty: true }, globals: phone };
export const PhoneInspection: Story = { args: { compact: true }, globals: phone, play: inspect };
export const Review: Story = { args: { review: true }, globals: { locale: 'cs' }, play: inspect };
export const WithoutIllustration: Story = {
  play: async ({ canvas, canvasElement }) => {
    await canvas.findAllByRole('button');

    for (const image of canvasElement.querySelectorAll('svg image')) {
      image.removeAttribute('href');
      await fireEvent.error(image);
    }

    await expect(canvasElement.querySelectorAll('[data-tier=family]')).toHaveLength(16);
  },
};
