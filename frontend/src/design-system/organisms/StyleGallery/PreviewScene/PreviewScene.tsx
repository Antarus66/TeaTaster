import { Component, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlowingProvider } from '@/design-system';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import {
  flowingTree,
  infusions,
  profileTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { dianHong } from '@/design-system/profile/dianHong';
import { AppearanceContext, useEditionAppearance } from '@/design-system/profile/styles/appearance';
import type { PremiumStyle, PublishedWheel } from '@/design-system/profile/styles/catalog';
import { useSquare } from '@/shared/hooks';
import type { ProfileEvent, ProfileState, View } from '@/shared/types/profile';
import s from '@/design-system/organisms/StyleGallery/PreviewScene/PreviewScene.module.css';

type Sample = Readonly<{
  key: string;
  style: PremiumStyle | PublishedWheel['style'];
  teaWheel: boolean;
}> &
  ({ kind: 'published'; edition: PublishedWheel } | { kind: 'temporary'; style: PremiumStyle });

type Props = { sample: Sample; view: View };

function Unavailable() {
  const { t } = useTranslation();
  return <Alert>{t('styleGallery.unavailable')}</Alert>;
}

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Unavailable /> : this.props.children;
  }
}

const currentGroups = dianHong.groups.map((group) => ({ ...group, fields: [] }));

function Scene({ sample, view }: Props) {
  const { ref, size } = useSquare();
  const edition = sample.kind === 'published' ? sample.edition : undefined;
  const resolved = useEditionAppearance(edition, 'review');
  const appearance = sample.kind === 'temporary' ? { style: sample.style } : resolved;
  const [state, set] = useState<ProfileState>({
    view,
    panel: 'table',
    selection: { kind: 'all' },
    mesh: false,
    names: view === 'profile',
    infusions: false,
  });
  const tree = sample.teaWheel ? flowingTree : profileTree;
  const groups = sample.teaWheel ? currentGroups : infusions;

  function dispatch(event: ProfileEvent) {
    if (event.type === 'names' || event.type === 'infusions' || event.type === 'mesh') {
      set((current) => ({ ...current, [event.type]: !current[event.type] }));
    }

    if (event.type === 'select') set((current) => ({ ...current, selection: event.selection }));
  }

  if (sample.kind === 'published' && resolved.failed) return <Unavailable />;

  return (
    <AppearanceContext.Provider value={appearance}>
      <div className={s.scene} ref={ref} data-edition={sample.style}>
        {view === 'wheel' ? (
          size > 0 && (
            <FlowingProvider width={size}>
              <AromaCircle width={size} aromaTree={tree} projection={!!resolved.face} />
            </FlowingProvider>
          )
        ) : (
          <ProfileScene
            mode="review"
            data={{ tracking: true, groups, tree }}
            state={state}
            dispatch={dispatch}
          />
        )}
      </div>
    </AppearanceContext.Provider>
  );
}

export function PreviewScene(props: Props) {
  return (
    <Boundary key={props.sample.key + ':' + props.view}>
      <Scene key={props.sample.key + ':' + props.view} {...props} />
    </Boundary>
  );
}
