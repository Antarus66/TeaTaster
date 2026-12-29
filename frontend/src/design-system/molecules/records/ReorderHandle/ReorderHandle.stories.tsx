import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import s from '@/design-system/molecules/records/ReorderHandle/ReorderHandle.module.css';
import { ReorderHandle } from '@/design-system/molecules/records/ReorderHandle/ReorderHandle';

function List() {
  const [ids, setIds] = useState<readonly string[]>(['Citrus', 'Shino']);
  const [selected, select] = useState<string>();
  const move = (_: string, next: readonly string[]) => setIds(next);
  const handles = ids.map((id, index) => (
    <li className={s.row} data-id={id} key={id}>
      <ReorderHandle
        label={'Move ' + id + ' · ' + (index + 1)}
        rank={index + 1}
        hint="Use the arrow keys or choose two handles"
        id={id}
        ids={ids}
        selected={selected}
        onSelect={select}
        onMove={move}
      />
      {id}
    </li>
  ));
  return <ol>{handles}</ol>;
}
const meta = { title: 'Molecules/Records/Reorder handle', component: List } satisfies Meta<
  typeof List
>;
export default meta;
export const TwoTaps: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    const [first, second] = canvas.getAllByRole('button');
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(first);
    await expect(canvas.getAllByRole('button')[0]).toBe(second);
  },
};
