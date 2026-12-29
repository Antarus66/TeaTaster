import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import {
  NamedWheels,
  type Assignment,
  type Command,
  type Result,
} from '@/design-system/organisms/NamedWheels/NamedWheels';
import { designs } from '@/design-system/wheels';

function Editor({ empty = false }: { empty?: boolean }) {
  const [wheels, set] = useState<readonly Assignment[]>(
    empty
      ? []
      : designs.map((design, i) => ({
          design,
          collection: design.stock,
          id: String(i + 1),
          name: design.name,
          publication: i + 1,
        })),
  );
  async function save(command: Command): Promise<Result> {
    const id = command.id || String(wheels.length + 1);
    set([{ ...command, id }, ...wheels.filter((w) => w.id !== id)]);
    return { selected: id };
  }
  return (
    <NamedWheels
      catalog="local"
      operation={localOperation}
      collections={{ TeaRoom: 2, TeaWheel: 1 }}
      wheels={wheels}
      save={save}
    />
  );
}
const localOperation = () => 'storybook';
const meta = { title: 'Organisms/Named wheels', component: Editor } satisfies Meta<typeof Editor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Table: Story = {};
export const Empty: Story = { args: { empty: true } };
