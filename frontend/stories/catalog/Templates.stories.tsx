import * as D from '@/design-system';

import { Panel, RecordCard } from '@stories/catalog/Organisms.stories';
import { BrewingFields, InfusionGroup } from '@stories/catalog/Molecules.stories';

const meta = { title: 'Templates' };

export default meta;

export function ListingLayout() {
  return (
    <D.ListingLayout>
      <RecordCard />
      <RecordCard />
    </D.ListingLayout>
  );
}

export function WorkspaceLayout() {
  return (
    <D.WorkspaceLayout
      left={
        <D.Panel>
          <BrewingFields />
        </D.Panel>
      }
      right={<Panel />}
    >
      <InfusionGroup />
    </D.WorkspaceLayout>
  );
}
