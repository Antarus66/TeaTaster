import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ProfilePanel from '../components/profile/panel';
import type { PanelProps, ProfileState } from '../models/profile/contracts';
import { readings } from '../models/review';
import { profileFixtures, profileState } from './profileFixtures';

type ExampleProps = {
  title?: string;
  fixture?: keyof typeof profileFixtures;
  initial?: Partial<ProfileState>;
  mode?: PanelProps['mode'];
  size?: 'short' | 'phone';
};

function Example({
  fixture = 'spring',
  initial,
  mode = 'live',
  size,
  title = 'Spring Mist',
}: ExampleProps) {
  const { t, i18n } = useTranslation();
  const data = profileFixtures[fixture];
  const [state, set] = useState({ ...profileState, ...initial });
  // Show the requested intent without starting a timer or importing a route.
  const dispatch: PanelProps['dispatch'] = (event) => {
    if (event.type === 'select') set({ ...state, playing: false, selection: event.selection });
    if (event.type === 'panel') set({ ...state, panel: event.panel });
    if (event.type === 'pause') set({ ...state, playing: false });
    if (event.type === 'play') {
      const first = data.groups[0]?.number;
      if (first) set({ ...state, playing: true, selection: { kind: 'group', number: first } });
    }
  };
  const groups = data.groups.map((group) => ({
    ...group,
    fields: readings(
      Object.fromEntries(group.fields.map((field) => [field.key, field.value])),
      t,
    ),
  }));
  return (
    <div
      style={{
        width:
          size === 'phone'
            ? 'min(100%,358px)'
            : size === 'short'
              ? 'min(calc(100vw - 32px), 318px)'
              : 'min(100%, clamp(318px, 25.5vw, 434px))',
        height:
          size === 'phone'
            ? 'min(320px, 90dvh)'
            : size === 'short'
              ? 'clamp(200px, 42vw, 248px)'
              : 'min(788px, 90dvh)',
      }}
    >
      <ProfilePanel
        title={title}
        facts={i18n.language === 'ua' ? 'Улун · 2026' : 'Oolong · 2026'}
        state={state}
        mode={mode}
        data={{ ...data, groups }}
        dispatch={dispatch}
      />
    </div>
  );
}

const meta = { title: 'Organisms/Profile panel', component: Example } satisfies Meta<
  typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
const phone = { locale: 'ua', viewport: { value: 'phone' } };

export const Table: Story = {};
export const Infusions: Story = {
  args: {
    mode: 'review',
    initial: { panel: 'infusions', selection: { kind: 'group', number: 3 } },
  },
};
export const TracedAroma: Story = {
  args: { initial: { selection: { kind: 'aroma', id: '4' } } },
};
export const RecordedAndUnset: Story = {
  args: { fixture: 'rated', initial: { selection: { kind: 'cell', id: '9', number: 2 } } },
};
export const Sparse: Story = { args: { fixture: 'sparse' } };
export const OneAndTwo: Story = { args: { fixture: 'oneAndTwo' } };
export const Empty: Story = { args: { fixture: 'empty' } };
export const InnerOnly: Story = {
  args: { fixture: 'inner', initial: { selection: { kind: 'group', number: 1 } } },
};
export const Untracked: Story = { args: { fixture: 'session' } };
export const TwentyGroups: Story = { args: { fixture: 'many', mode: 'review' } };
export const Phone: Story = {
  globals: phone,
  args: { size: 'phone', initial: { selection: { kind: 'group', number: 3 } } },
};
export const Narrow: Story = {
  globals: phone,
  args: {
    fixture: 'many',
    size: 'short',
    initial: { selection: { kind: 'group', number: 20 } },
  },
};
export const LongName: Story = {
  globals: phone,
  args: {
    title: 'Весняний туман над гірським садом '.repeat(4).trim(),
    fixture: 'many',
    size: 'short',
    initial: { selection: { kind: 'group', number: 20 } },
  },
};
