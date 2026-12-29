import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabPanel, ShinoShelf } from '@/design-system';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { ShelfScope } from '@/design-system/wheels/designs/Shino/wheel/Shino/browser/ShelfScope';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { useSquare } from '@/shared/hooks';
import { all, group, repeated } from '@/shared/models/profile';
import type { ProfileEvent, ProfileState, View } from '@/shared/types/profile';
import { shinoData as data } from '@stories/profile/shino';
import w from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';
import { useMaterial, type Finish } from '@stories/ShinoPrototype/crackle';
import s from '@stories/ShinoPrototype/Study.module.css';

const titles = {
  en: {
    crackle: 'Crackle glaze',
    painted: 'Painted petals',
    glaze: 'Pooled glaze',
    iron: 'Iron bridge',
    clay: 'Exposed clay',
  },
  ua: {
    crackle: 'Полива з кракле',
    painted: 'Мальовані пелюстки',
    glaze: 'Наплив поливи',
    iron: 'Залізний міст',
    clay: 'Відкрита глина',
  },
  cs: {
    crackle: 'Krakelovaná glazura',
    painted: 'Malované lístky',
    glaze: 'Stékající glazura',
    iron: 'Železný most',
    clay: 'Odkrytá hlína',
  },
};
const selection = data.groups.flatMap((g) => g.picks);

function Wheel() {
  const { ref, size } = useSquare();
  return (
    <ShelfScope>
      <div className={s.wheel}>
        <div className={s.square} ref={ref}>
          {size > 0 && <AromaCircle width={size} aromaTree={shinoTree} selected={selection} />}
        </div>
        <ShinoShelf />
      </div>
    </ShelfScope>
  );
}

function inspect(view: View) {
  return { view, selection: view === 'profile' ? group(2) : all, names: view === 'tower' };
}
export function Study({ material, initial }: { material: Finish; initial: View }) {
  const { t, i18n } = useTranslation();
  const names = i18n.language === 'ua' ? titles.ua : i18n.language === 'cs' ? titles.cs : titles.en;
  const id = useId();
  const [state, set] = useState<ProfileState>({
    ...inspect(initial),
    panel: 'table',
    infusions: true,
  });
  function dispatch(event: ProfileEvent) {
    switch (event.type) {
      case 'view':
        set({ ...state, ...inspect(event.view) });
        break;
      case 'panel':
        set({ ...state, panel: event.panel });
        break;
      case 'names':
      case 'infusions':
        set({ ...state, [event.type]: !state[event.type] });
        break;
      case 'select':
        set({
          ...state,
          selection: repeated(state.selection, event.selection) ? all : event.selection,
        });
        break;
    }
  }
  const switchView = (view: View) => dispatch({ type: 'view', view });
  const { surface, ready } = useMaterial(material);
  const props = { data, state, dispatch };
  return (
    <AppearanceContext.Provider value={{ style: 'shino', surface }}>
      <main className={s.page} data-finish={ready ? material : undefined}>
        <div className={s.nav}>
          <Tabs<View>
            id={id}
            placement="header"
            label={t('profile.view')}
            items={[
              { value: 'wheel', icon: 'wheel', label: t('profile.wheel') },
              { value: 'profile', icon: 'plan', label: t('profile.plan') },
              { value: 'tower', icon: 'tower', label: t('profile.tower') },
            ]}
            value={state.view}
            onChange={switchView}
          />
        </div>
        <TabPanel id={id} value={state.view} className={w.view} tabIndex={-1}>
          {state.view === 'wheel' ? (
            <Wheel />
          ) : (
            <div className={w.projection}>
              <div className={w.scene}>
                <ProfileScene {...props} />
              </div>
              <div className={w.panel}>
                <ProfilePanel
                  {...props}
                  mode="review"
                  title="Tieguanyin"
                  facts={'Shino · ' + names[material]}
                />
              </div>
            </div>
          )}
        </TabPanel>
      </main>
    </AppearanceContext.Provider>
  );
}
