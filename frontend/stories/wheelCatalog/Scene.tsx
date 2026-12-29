import { Component, useState, type ReactNode } from 'react';
import { Alert, FlowingProvider } from '@/design-system';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import { AppearanceContext, useEditionAppearance } from '@/design-system/profile/styles/appearance';
import type { DesignId } from '@/design-system/wheels';
import { useSquare } from '@/shared/hooks';
import type { ProfileEvent, ProfileState, View } from '@/shared/types/profile';
import { dianHong } from '@/design-system/profile/dianHong';
import { profileState } from '@stories/profile/profileFixtures';
import { editionSample } from '@stories/tasting/wheelCatalog';
import { useLabels } from '@stories/wheelCatalog/labels';
import s from '@stories/wheelCatalog/library.module.css';

export function Unavailable() {
  return <Alert>{useLabels().unavailable}</Alert>;
}

// Keep destinations outside the boundary. Selecting another view retries the scene.
export class PreviewBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Unavailable /> : this.props.children;
  }
}

const groups = dianHong.groups.map((group) => ({ ...group, fields: [] }));

export function Scene({ style, view }: { style: DesignId; view: View }) {
  const { ref, size } = useSquare();
  const [{ edition, revision, tree }] = useState(() => editionSample(style));
  const appearance = useEditionAppearance(edition, 'review', revision);
  const [state, set] = useState<ProfileState>({
    ...profileState,
    view,
    names: style === 'cloudy-mountains' && view === 'profile',
    infusions: false,
  });
  function dispatch(event: ProfileEvent) {
    if (event.type === 'names' || event.type === 'infusions') {
      set({ ...state, [event.type]: !state[event.type] });
    }

    if (event.type === 'select') set({ ...state, selection: event.selection });
  }

  if (appearance.failed) return <Unavailable />;

  return (
    <AppearanceContext.Provider value={appearance}>
      <div className={s.scene} ref={ref} data-edition={style}>
        {view === 'wheel' ? (
          size > 0 && (
            <FlowingProvider width={size}>
              <AromaCircle width={size} aromaTree={tree} locked projection={!!appearance.face} />
            </FlowingProvider>
          )
        ) : (
          <ProfileScene
            mode="review"
            data={{ tracking: dianHong.tracking, groups, tree }}
            state={state}
            dispatch={dispatch}
          />
        )}
      </div>
    </AppearanceContext.Provider>
  );
}
