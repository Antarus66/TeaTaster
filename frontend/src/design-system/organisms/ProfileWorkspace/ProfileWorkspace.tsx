import { createContext, useCallback, useContext, useId, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import type { View } from '@/shared/types/profile';

import { ShelfScope } from '@/design-system/wheels/designs/Shino/wheel/Shino/browser/ShelfScope';
import { StyleGallery } from '@/design-system/organisms/StyleGallery/StyleGallery';
import {
  AppearanceContext,
  useEditionAppearance,
  useLiveStyle,
} from '@/design-system/profile/styles/appearance';
import { temporaryPreviews } from '@/design-system/profile/styles/menu';
import { Alert, TabPanel, Tabs } from '@/design-system';
import type { WorkspaceProps } from '@/design-system/profile/workspace';
import { evolutionGuidance } from '@/design-system/labels/profile';
import { useProfileController } from '@/design-system/profile/useProfileController';
import { HeaderTabs, useStyleHeader } from '@/design-system/profile/header';
import { useRevealGroup, useWheelBounds } from '@/design-system/organisms/ProfileWorkspace/layout';

import styles from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';

export { ProfileHeaderScope, ProfileHeaderSlot } from '@/design-system/profile/header';

const Recovery = createContext<() => void>(() => {});
export const useRequestFullWheel = () => useContext(Recovery);

export default function ProfileWorkspace(props: WorkspaceProps) {
  const { identity, mode, current, Scene, Panel, title, facts, children } = props;
  const { data } = props;
  const { t, i18n } = useTranslation();
  const id = useId();
  const { access, slot } = useStyleHeader();
  const scope = [access?.generation, identity].join(':');
  const pinned = useEditionAppearance(props.edition, mode, props.revision);
  const picker = mode === 'live' && !props.pending ? props.picker : undefined;
  const liveStyle = useLiveStyle(
    scope,
    !!(data.tree && picker && access?.granted),
    picker && temporaryPreviews(picker),
  );
  const appearance = liveStyle?.current
    ? {
        style: liveStyle.current,
        face: undefined,
        recover: () => liveStyle.choose(),
        failed: false,
      }
    : pinned;
  const { requestFullWheel, ...profile } = useProfileController(
    props,
    appearance.style === 'shino',
  );
  const { state, dispatch } = profile;
  const wheel = state.view === 'wheel';
  const [projecting, setProjecting] = useState<string>();

  if (projecting !== undefined && (projecting !== identity || !data.tree)) {
    setProjecting(undefined);
  }

  // Release the editor immediately on departure. Wait for the reverse animation
  // to settle before restoring it, even when the user interrupts the transition.
  const active = wheel && projecting === undefined;
  const onRest = useCallback((view: View) => {
    if (view === 'wheel') setProjecting(undefined);
  }, []);

  useLayoutEffect(() => {
    // Recovery can switch views without a pointer or keyboard event on the tabs.
    if (wheel && !active) {
      document.getElementById(id + '-tab-wheel')?.focus({ preventScroll: true });
    }
  }, [wheel, active, id]);

  const { full, wheelRect } = useWheelBounds();
  useRevealGroup(full, active, current, i18n.language);

  const switchView = (view: View) => {
    if (view !== 'wheel') setProjecting(identity);

    dispatch({ type: 'view', view });
  };

  return (
    <AppearanceContext.Provider value={appearance}>
      {data.tree &&
        access &&
        slot &&
        picker &&
        createPortal(
          <StyleGallery
            key={scope}
            edition={props.edition}
            picker={picker}
            liveStyle={liveStyle}
          />,
          slot,
        )}
      {data.tree ? (
        <HeaderTabs>
          <Tabs<View>
            id={id}
            label={t('profile.view')}
            placement="header"
            items={[
              { value: 'wheel', label: t('profile.wheel'), icon: 'wheel' },
              { value: 'profile', label: t('profile.plan'), icon: 'plan' },
              { value: 'tower', label: t('profile.tower'), icon: 'tower' },
            ]}
            value={state.view}
            onChange={switchView}
          />
        </HeaderTabs>
      ) : (
        <span hidden id={id + '-tab-wheel'}>
          {t('profile.wheel')}
        </span>
      )}
      <TabPanel
        id={id}
        value={state.view}
        tabIndex={-1}
        className={styles.view}
        data-view={state.view}
        data-tabs={!!data.tree}
      >
        <div ref={full} className={styles.full} inert={!active} aria-hidden={!active}>
          <Recovery.Provider value={requestFullWheel}>
            <ShelfScope show={props.onInspect}>{children(active)}</ShelfScope>
          </Recovery.Provider>
        </div>
        {data.tree && (
          <div className={styles.projection} inert={wheel} aria-hidden={wheel}>
            <div className={styles.scene}>
              <Scene
                key={identity}
                {...profile}
                mode={mode}
                guidance={evolutionGuidance(mode, data)}
                wheelRect={wheelRect}
                onRest={onRest}
              />
            </div>
            {!wheel && (
              <div className={styles.panel}>
                <Panel {...profile} mode={mode} title={title} facts={facts} />
              </div>
            )}
          </div>
        )}
        {appearance.failed && (
          <div className={styles.failure}>
            <Alert>{t('styleGallery.fallback')}</Alert>
          </div>
        )}
      </TabPanel>
    </AppearanceContext.Provider>
  );
}
