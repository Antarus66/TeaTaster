// Disposable waterfall studies on the six-infusion Ripple pools review.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useMemo, useState } from 'react';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import layout from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { paintSurface } from '@/design-system/profile/styles/surfaces';
import type { ProfileSurface } from '@/design-system/profile/projection/surface';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import { adjacentPairs, repeated } from '@/shared/models/profile';
import type { ProfileEvent, ProfileState } from '@/shared/types/profile';
import { traceGroups } from '@stories/profile/trace';
import { editionSample } from '@stories/tasting/wheelCatalog';
import { drawFall, type Waterfall } from '@stories/RippleWaterfallsPrototype/paint';

const data = { tree: editionSample('ripple').tree, tracking: true, groups: traceGroups };
const model = sceneGeometry({ style: 'ripple', data });
const pairs = adjacentPairs(model.planes.flatMap(({ points }) => points));
const initial: ProfileState = {
  selection: { kind: 'aroma', id: 'jasmine' },
  names: false,
  infusions: true,
  panel: 'table',
  view: 'tower',
};

function Study({ waterfall }: { waterfall: Waterfall }) {
  const [state, set] = useState(initial);
  const surface = useMemo<ProfileSurface>(
    () => (ctx, frame, plane, labels, opacity, trace) => {
      if (state.selection.kind === 'aroma') {
        const pair = pairs.find(({ to }) => to.number === plane.number && to.id === trace);

        if (pair) drawFall(ctx, frame, pair, waterfall);
      }

      // Use the ordinary lake and stone painter, including its filtered inspection view.
      const points = trace ? plane.points.filter((point) => point.id === trace) : plane.points;
      const tint = (id: string) => labels.get(id)!.color;
      paintSurface(ctx, frame, 'ripple', points, trace ? [] : plane.outline, tint, opacity);
    },
    [state.selection.kind, waterfall],
  );

  function dispatch(event: ProfileEvent) {
    switch (event.type) {
      case 'select':
        set({
          ...state,
          selection: repeated(state.selection, event.selection) ? { kind: 'all' } : event.selection,
        });
        break;
      case 'panel':
        set({ ...state, panel: event.panel });
        break;
      case 'infusions':
      case 'names':
        set({ ...state, [event.type]: !state[event.type] });
        break;
    }
  }

  return (
    <AppearanceContext.Provider value={{ style: 'ripple', surface }}>
      <main className={layout.view} style={{ height: '100dvh' }}>
        <div className={layout.projection}>
          <div className={layout.scene}>
            <ProfileScene data={data} state={state} dispatch={dispatch} />
          </div>
          <div className={layout.panel}>
            <ProfilePanel
              data={data}
              state={state}
              dispatch={dispatch}
              mode="review"
              title="Spring Mist"
            />
          </div>
        </div>
      </main>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Tea views/Ripple waterfalls',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Ink stream', args: { waterfall: 'stream' } };
export const B: Story = { name: 'B · Silk curtain', args: { waterfall: 'curtain' } };
export const C: Story = { name: 'C · Beaded fall', args: { waterfall: 'beads' } };
