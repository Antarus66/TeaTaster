import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState, type MouseEvent } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Button, Heading } from '@/design-system';
import { designs, wheelDesigns } from '@/design-system/wheels';
import {
  NamedWheels,
  useWheelLabels,
  type Assignment,
  type Command,
  type Result,
  type Problem,
} from '@/design-system/organisms/NamedWheels/NamedWheels';
import { SessionContext } from '@/features/account';
import { Navigation } from '@/features/shell';

const user = {
  id: 'review',
  name: 'Alex Novak',
  image: null,
  role: 'admin',
  membership: {
    key: 'free',
    name: 'Free',
    benefits: [] as string[],
    ends_at: null,
    fallback: null,
  },
  premium_styles: false,
} as const;
const noop = () => {};
const rows: readonly Assignment[] = [
  ...['Morning ink', 'Evening ink'].map((name, i) => ({
    name,
    id: String(i + 10),
    publication: i + 10,
    design: wheelDesigns.brush,
    collection: 'TeaWheel' as const,
  })),
  ...designs.map((design, i) => ({
    design,
    collection: design.stock,
    id: String(i + 1),
    name: design.name,
    publication: i + 1,
  })),
];

function Page({ problem }: { problem?: Problem }) {
  const l = useWheelLabels();
  const [home, returnHome] = useState(false);
  const [wheels, set] = useState(rows);
  const [recovered, recover] = useState(false);
  const backToAdmin = () => returnHome(false);
  const leave = () => returnHome(true);
  function navigate(e: MouseEvent) {
    if (e.target instanceof Element && e.target.closest('a')) {
      e.preventDefault();
      leave();
    }
  }
  async function save(command: Command): Promise<Result> {
    if (problem && !recovered) {
      recover(true);
      return { error: problem };
    }

    const id = command.id || String(wheels.length + 1);
    const item = { ...command, id, publication: (command.publication ?? wheels.length) + 1 };
    set(command.id ? wheels.map((w) => (w.id === id ? item : w)) : [item, ...wheels]);
    return { selected: id };
  }
  return (
    <SessionContext.Provider
      value={{ user, checking: false, failed: false, login: noop, logout: leave, refresh: noop }}
    >
      <div onClickCapture={navigate}>
        <Navigation pathname="/admin/tea/wheel/availability/" />
        {home ? (
          <main>
            <Heading level={1}>{l.home}</Heading>
            <Button onClick={backToAdmin}>{l.admin}</Button>
          </main>
        ) : (
          <NamedWheels
            wheels={wheels}
            save={save}
            catalog="local"
            operation={localOperation}
            collections={{ TeaWheel: 1, TeaRoom: 2 }}
          />
        )}
      </div>
    </SessionContext.Provider>
  );
}
const localOperation = () => 'storybook';
const meta = {
  title: 'Pages/Administration/Named wheels',
  component: Page,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Page>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Edit: Story = {};
async function create(element: HTMLElement) {
  const button = element.querySelector<HTMLButtonElement>('[data-new]');

  if (!button) throw Error('Missing New wheel');

  await userEvent.click(button);
  await expect(within(element).getByRole('textbox')).toHaveValue('');
}
export const Create: Story = { play: ({ canvasElement }) => create(canvasElement) };
async function failure(element: HTMLElement) {
  await create(element);
  await userEvent.type(within(element).getByRole('textbox'), 'Jasmine');
  const submit = element.querySelector<HTMLButtonElement>('[data-save]');

  if (!submit) throw Error('Missing save');

  await userEvent.click(submit);
  await expect(await within(element).findByRole('alert')).toBeVisible();
}
export const Conflict: Story = {
  args: { problem: 'conflict' },
  play: ({ canvasElement }) => failure(canvasElement),
};
export const Interrupted: Story = {
  args: { problem: 'unknown' },
  play: ({ canvasElement }) => failure(canvasElement),
};
