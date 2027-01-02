import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/design-system/contracts';
import { useState } from 'react';
import { expect, fireEvent } from 'storybook/test';

import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

function Sample({ review = false, strength = false }: { review?: boolean; strength?: boolean }) {
  const [values, setValues] = useState<Record<string, Intensity>>({ lemon: 3 });
  function change(id: string, value?: Intensity) {
    setValues((current) => {
      const next = { ...current };

      if (value) next[id] = value;
      else delete next[id];

      return next;
    });
  }
  function pick(note: Aroma) {
    set((ids) => (ids.includes(note.id) ? ids : [...ids, note.id]));
  }
  const [picked, set] = useState(['sample-3-9', 'lemon']);
  const toggle = (note: Aroma) =>
    set((ids) => (ids.includes(note.id) ? ids.filter((id) => id !== note.id) : [...ids, note.id]));
  return (
    <AppearanceContext.Provider value={{ style: 'minimalist', face: 'flowing' }}>
      <FlowingProvider width={320}>
        <AromaCircle
          width={320}
          aromaTree={flowingTree}
          face="flowing"
          selected={picked}
          onPick={review ? undefined : toggle}
        />
        <FamilyBrowser
          tree={flowingTree}
          selected={picked}
          onPick={review ? undefined : strength ? pick : toggle}
          intensity={strength ? { values, change } : undefined}
        />
      </FlowingProvider>
    </AppearanceContext.Provider>
  );
}

const meta = { title: 'Organisms/Family browser', component: Sample } satisfies Meta<typeof Sample>;
export default meta;
type Story = StoryObj<typeof meta>;
const open: Story['play'] = async ({ canvas }) => {
  const family = canvas.getByRole('button', { name: /^(Bright fruit|Свіжі фрукти|Svěží ovoce)$/ });
  await fireEvent.keyDown(family, { key: 'Enter' });
  await expect(canvas.queryByRole('combobox')).toBeNull();
  await expect(canvas.getAllByRole('group')).toHaveLength(2);
};

export const Overview: Story = {};
export const FreshFruit: Story = {
  play: async (context) => {
    await open(context);
    const pear = context.canvas.getByRole('button', { name: 'Pear' });
    await context.userEvent.click(pear);
    await expect(pear).toHaveAttribute('aria-pressed', 'true');
  },
};
export const Compact: Story = {
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
  play: open,
};
export const Review: Story = { args: { review: true }, globals: { locale: 'cs' }, play: open };

export const StrengthOnPick: Story = {
  args: { strength: true },
  play: async (context) => {
    await open(context);
    await context.userEvent.click(context.canvas.getByRole('button', { name: 'Pear' }));
    await expect(document.querySelector('[data-intensity-popup] input')).toHaveValue('4');
  },
};
