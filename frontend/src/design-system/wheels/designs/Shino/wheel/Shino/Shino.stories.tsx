import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, waitFor } from 'storybook/test';
import { useState } from 'react';
import { useSquare } from '@/shared/hooks';
import type { Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { ShinoShelf } from '@/design-system';
import { ShelfScope } from '@/design-system/wheels/designs/Shino/wheel/Shino/browser/ShelfScope';
import { shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';

function Drawing({ saved = false, compact = false }: { saved?: boolean; compact?: boolean }) {
  const { ref, size } = useSquare();
  const [chosen, set] = useState(['sample-2-8', 'sample-3-9', 'light-honey']);
  const [values, update] = useState<Record<string, Intensity>>({});
  const pick = ({ id }: Aroma) =>
    set(chosen.includes(id) ? chosen.filter((k) => k !== id) : [...chosen, id]);
  function change(id: string, value?: Intensity) {
    const next = { ...values };

    if (value) {
      next[id] = value;

      if (!chosen.includes(id)) set([...chosen, id]);
    } else {
      delete next[id];
    }

    update(next);
  }
  return (
    <AppearanceContext.Provider value={{ style: 'shino' }}>
      <ShelfScope>
        <div
          style={{ width: compact ? 'min(100%, 358px)' : 'min(100%, 835px)', marginInline: 'auto' }}
        >
          <div ref={ref} style={{ width: '100%', aspectRatio: 1 }}>
            {size > 0 && (
              <AromaCircle
                width={size}
                aromaTree={shinoTree}
                selected={chosen}
                onPick={saved ? undefined : pick}
                intensity={saved ? undefined : { values, change }}
              />
            )}
          </div>
          <ShinoShelf />
        </div>
      </ShelfScope>
    </AppearanceContext.Provider>
  );
}
const meta = {
  title: 'Organisms/Aroma circle/Shino',
  component: Drawing,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Drawing>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Live: Story = {};
export const Phone: Story = {
  args: { compact: true },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const Review: Story = { args: { saved: true } };

export const CompactChoices: Story = {
  args: { compact: true },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-tier=group][role=button]')).toBeVisible(),
    );
    const group = canvasElement.querySelectorAll('[data-tier=group]')[7];
    await fireEvent.keyDown(group, { key: 'Enter' });
    await expect(canvasElement.querySelector('[data-list-note]')).toBeVisible();
  },
};
