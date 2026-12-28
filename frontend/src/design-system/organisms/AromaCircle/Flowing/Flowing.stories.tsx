import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent } from 'storybook/test';
import { useState } from 'react';
import type { Aroma } from '@/shared/models/wheel';
import { useSquare } from '@/shared/hooks';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

const recorded = ['sample-2-8', 'sample-3-9', 'light-honey'];

function GlazedWheel({
  phone,
  empty,
  review,
}: {
  phone?: boolean;
  empty?: boolean;
  review?: boolean;
}) {
  const { ref, size } = useSquare();
  const [selected, select] = useState(empty ? [] : recorded);

  function pick({ id }: Aroma) {
    select(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }

  return (
    <AppearanceContext.Provider value={{ style: 'minimalist', face: 'flowing' }}>
      <FlowingProvider width={size}>
        <div
          ref={ref}
          style={{ width: phone ? 358 : 787, maxWidth: 'calc(100vw - 32px)', aspectRatio: '1' }}
        >
          {size > 0 && (
            <AromaCircle
              face="flowing"
              width={size}
              aromaTree={flowingTree}
              selected={selected}
              onPick={review ? undefined : pick}
            />
          )}
        </div>
        <FamilyBrowser tree={flowingTree} selected={selected} onPick={review ? undefined : pick} />
      </FlowingProvider>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Organisms/Aroma circle/Flowing hues',
  component: GlazedWheel,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof GlazedWheel>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };

const inspect: Story['play'] = async ({ canvasElement, canvas }) => {
  await canvas.findAllByRole('button');
  const group = canvasElement.querySelector('[data-id="group-2-2"]');

  if (!group) throw Error('Missing Sweet blossoms');

  await fireEvent.click(group);
  await expect(group).toHaveAttribute('aria-pressed', 'true');
};

export const Empty: Story = { args: { empty: true } };
export const Overview: Story = {};
export const Inspection: Story = { play: inspect };
export const Phone: Story = { args: { phone: true }, globals: phone };
export const PhoneInspection: Story = { args: { phone: true }, globals: phone, play: inspect };
export const Review: Story = { args: { review: true }, globals: { locale: 'cs' }, play: inspect };
