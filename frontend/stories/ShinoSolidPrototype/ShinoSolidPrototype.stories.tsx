// Three closed clay forms for the same six Shino infusions, switched in Storybook.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/design-system';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { all, repeated } from '@/shared/models/profile';
import type { ProfileEvent, ProfileState } from '@/shared/types/profile';
import { shinoData as data } from '@stories/profile/shino';
import type { makeStudy } from '@stories/ShinoSolidPrototype/surface';
import type { Form } from '@stories/ShinoSolidPrototype/body';
import w from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';

const titles = {
  en: { stone: 'Milk stone', bloom: 'Fluted blossom', cut: 'Iron facets' },
  ua: { stone: 'Молочний камінь', bloom: 'Рельєфна квітка', cut: 'Залізні грані' },
  cs: { stone: 'Mléčný kámen', bloom: 'Žebrovaný květ', cut: 'Železné plošky' },
};
function Study({ form }: { form: Form }) {
  const { t, i18n } = useTranslation();
  const titlesByForm =
    i18n.language === 'ua' ? titles.ua : i18n.language === 'cs' ? titles.cs : titles.en;
  const [study, setStudy] = useState<ReturnType<typeof makeStudy> | null>();
  const [state, setState] = useState<ProfileState>({
    view: 'tower',
    selection: all,
    panel: 'table',
    names: false,
    infusions: true,
  });
  useEffect(() => {
    let disposed = false;
    let piece: ReturnType<typeof makeStudy> | undefined;
    void import('@stories/ShinoSolidPrototype/surface')
      .then(({ makeStudy }) => {
        if (disposed) return;

        piece = makeStudy(form);
        setStudy(piece);
      })
      .catch(() => {
        if (!disposed) setStudy(null);
      });
    return () => {
      disposed = true;
      piece?.dispose();
    };
  }, [form]);
  function dispatch(event: ProfileEvent) {
    switch (event.type) {
      case 'panel':
        setState({ ...state, panel: event.panel });
        break;
      case 'names':
      case 'infusions':
        setState({ ...state, [event.type]: !state[event.type] });
        break;
      case 'select':
        setState({
          ...state,
          selection: repeated(state.selection, event.selection) ? all : event.selection,
        });
        break;
    }
  }
  const props = { data, state, dispatch };
  return (
    <AppearanceContext.Provider value={{ style: 'shino', surface: study?.artwork(state) }}>
      <main className={w.view} style={{ height: '100dvh' }} data-form={form}>
        <div className={w.projection}>
          <div className={w.scene}>
            {study === null && <Alert>{t('profile.unavailable')}</Alert>}
            {study && <ProfileScene {...props} />}
          </div>
          <div className={w.panel}>
            <ProfilePanel
              {...props}
              mode="review"
              title="Tieguanyin"
              facts={'Shino · ' + titlesByForm[form]}
            />
          </div>
        </div>
      </main>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Tea views/Shino solid',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Milk stone', args: { form: 'stone' } };
export const B: Story = { name: 'B · Fluted blossom', args: { form: 'bloom' } };
export const C: Story = { name: 'C · Iron facets', args: { form: 'cut' } };
