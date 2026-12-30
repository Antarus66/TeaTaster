// Disposable 2D finish study. Switch to the production wash without moving the wheel.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/design-system';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { usePaintedPetals } from '@/design-system/wheels/designs/Shino/profile/painted';
import { all, group, repeated } from '@/shared/models/profile';
import type { ProfileEvent, ProfileState } from '@/shared/types/profile';
import { shinoData } from '@stories/profile/shino';
import { glazedPetals } from '@stories/ShinoPetalGlazePrototype/glaze';
import s from '@stories/ShinoPetalGlazePrototype/Study.module.css';

function Study() {
  const { i18n } = useTranslation();
  const label =
    i18n.language === 'ua'
      ? 'Показати оригінал'
      : i18n.language === 'cs'
        ? 'Zobrazit originál'
        : 'Show original';
  const [original, setOriginal] = useState(false);
  const [state, set] = useState<ProfileState>({
    view: 'profile',
    panel: 'table',
    selection: group(2),
    names: true,
    infusions: true,
  });
  const painted = usePaintedPetals(true);
  const surface = original || !painted.surface ? painted.surface : glazedPetals(painted.surface);
  function toggle() {
    setOriginal(!original);
  }
  function dispatch(event: ProfileEvent) {
    if (event.type === 'select') {
      set({
        ...state,
        selection: repeated(state.selection, event.selection) ? all : event.selection,
      });
    }

    if (event.type === 'infusions') set({ ...state, infusions: !state.infusions });
  }

  return (
    <AppearanceContext.Provider value={{ style: 'shino', surface }}>
      <main
        className={s.study}
        data-finish={painted.ready ? (original ? 'original' : 'wash') : undefined}
      >
        <label className={s.compare}>
          <Checkbox checked={original} onChange={toggle} />
          {label}
        </label>
        <ProfileScene data={shinoData} state={state} dispatch={dispatch} />
      </main>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Tea views/Shino petal glaze',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Mineral wash' };
