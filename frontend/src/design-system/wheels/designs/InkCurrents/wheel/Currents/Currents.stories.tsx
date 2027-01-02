import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor, within, userEvent } from 'storybook/test';
import { useState } from 'react';
import { useSquare } from '@/shared/hooks';
import { layout, type Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

import { inkCurrents } from '@/design-system/wheels/designs/InkCurrents/definition';

const outerIds = new Set(layout(flowingTree).outer.map((aroma) => aroma.id));

const previewEdition = { ...inkCurrents, composition: inkCurrents.stock };

type Example = { preview?: boolean; compact?: boolean; empty?: boolean; review?: boolean };
function InkWheel({ compact, empty, review, preview }: Example) {
  const { ref, size } = useSquare();
  const [values, rate] = useState<Record<string, Intensity | undefined>>(
    empty ? {} : { jasmine: 4, lemon: undefined, 'light-honey': undefined },
  );
  const selected = Object.keys(values);

  function pick({ id }: Aroma) {
    const next = { ...values };

    if (selected.includes(id)) {
      if (!outerIds.has(id)) delete next[id];
    } else {
      next[id] = undefined;
    }

    rate(next);
  }

  function change(id: string, value?: Intensity) {
    rate({ ...values, [id]: value });
  }

  const strengths: Record<string, Intensity> = {};

  for (const [id, value] of Object.entries(values)) if (value) strengths[id] = value;

  const controls = review
    ? { infusion: { picks: selected, intensities: strengths, fields: [] } }
    : { onPick: pick, intensity: { values: strengths, change } };

  return (
    <AppearanceContext.Provider value={{ style: preview ? 'classic' : 'brush' }}>
      <div style={{ width: compact ? 358 : 840, maxWidth: 'calc(100vw - 32px)' }}>
        <div ref={ref} style={{ width: '100%', aspectRatio: '1' }}>
          {size > 0 && (
            <AromaCircle
              preview={preview}
              previewEdition={preview ? previewEdition : undefined}
              width={size}
              aromaTree={flowingTree}
              selected={selected}
              {...controls}
            />
          )}
        </div>
      </div>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Organisms/Aroma circle/Ink currents',
  component: InkWheel,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof InkWheel>;
export default meta;
type Story = StoryObj<typeof meta>;

const openFlowers: Story['play'] = async ({ canvasElement }) => {
  const group = await waitFor(() => {
    const target = canvasElement.querySelector<SVGGElement>(
      '[data-category="group-2-0"][role="button"]',
    );

    if (!target) throw Error('Missing flower group');

    return target;
  });
  group.focus();
  await userEvent.keyboard('{Enter}');
  const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
  await expect(dialog.querySelectorAll('[data-aroma]')).toHaveLength(4);
};

export const FlowingLabels: Story = {};
export const GuestPreview: Story = { args: { preview: true, empty: true, compact: true } };
export const Empty: Story = { args: { empty: true, compact: true } };
export const Phone: Story = { args: { compact: true }, globals: { locale: 'ua' } };
export const GardenFlowers: Story = { args: { compact: true }, play: openFlowers };
export const Recorded: Story = {
  args: { compact: true, review: true },
  globals: { locale: 'cs' },
  play: openFlowers,
};
