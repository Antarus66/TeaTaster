// Disposable study of the Glaze finish. Keep the approved vocabulary and original well.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Drawing } from '@stories/MinimalistPrototype/model';
import { ColorStudy } from '@stories/MinimalistPrototype/color/preview/ColorStudy';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';
import { Bowl, type Dividers } from '@stories/MinimalistPrototype/color/glaze/Bowl';
import type { Finish } from '@stories/MinimalistPrototype/color/glaze/surface';
import { guide } from '@stories/MinimalistPrototype/color/glaze/guide/Guide';
import { familiarFruit } from '@stories/MinimalistPrototype/color/glaze/guide/layout';

function treatment(finish: Finish, dividers: Dividers = 'none') {
  return function GlazedWheel({ chart }: Drawing) {
    return <Bowl finish={finish} chart={chart} dividers={dividers} />;
  };
}

const finishes = {
  Pearl: treatment('Pearl'),
  Confluence: treatment('Confluence'),
  Celadon: treatment('Celadon'),
  Sancai: treatment('Sancai'),
  WhiteGlaze: treatment('Confluence', 'groups'),
  CupBase: treatment('Confluence', 'families'),
  Full: guide('full'),
  Shortlist: guide('fruit'),
  Flowing: guide('flowing'),
};

function GlazeStudy({
  finish,
  startInOverview = false,
}: {
  finish: keyof typeof finishes;
  startInOverview?: boolean;
}) {
  return (
    <ColorStudy
      key={finish}
      groupsFor={finish === 'Shortlist' || finish === 'Flowing' ? familiarFruit : undefined}
      design="Glaze"
      palette={botanical}
      drawing={finishes[finish]}
      startInOverview={startInOverview}
    />
  );
}

const meta = {
  title: 'Tea views/Glaze',
  id: 'pages-prototypes-glaze',
  component: GlazeStudy,
  parameters: { layout: 'fullscreen' },
  argTypes: { finish: { control: false }, startInOverview: { control: false } },
} satisfies Meta<typeof GlazeStudy>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: '01 · Pearl', args: { finish: 'Pearl' } };
export const B: Story = { name: '02 · Confluence', args: { finish: 'Confluence' } };
export const C: Story = { name: '03 · Celadon', args: { finish: 'Celadon' } };
export const D: Story = { name: '04 · Sancai', args: { finish: 'Sancai' } };
export const E: Story = {
  name: '05 · Confluence · Ink pool',
  args: { finish: 'Confluence', startInOverview: true },
};
export const F: Story = {
  name: '06 · Confluence · White glaze',
  args: { finish: 'WhiteGlaze', startInOverview: true },
};
export const G: Story = {
  name: '07 · Confluence · Cup base',
  args: { finish: 'CupBase', startInOverview: true },
};
export const H: Story = {
  name: '08 · Confluence · All aromas',
  args: { finish: 'Full', startInOverview: true },
};
export const I: Story = {
  name: '09 · Confluence · Fruit selection',
  args: { finish: 'Shortlist', startInOverview: true },
};
export const J: Story = {
  name: '10 · Confluence · Flowing hues',
  args: { finish: 'Flowing', startInOverview: true },
};
