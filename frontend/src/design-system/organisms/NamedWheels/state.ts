import { useRef, useState } from 'react';
import { designs, type Design } from '@/design-system/wheels';

export const collections = ['TeaWheel', 'TeaRoom'] as const;
export type Collection = (typeof collections)[number];
export type Assignment = Readonly<{
  id: string;
  name: string;
  design: Design;
  collection: Collection;
  publication?: number;
}>;
export type Policy = Readonly<{
  catalog: string;
  collections: Readonly<Record<Collection, number>>;
}>;
export type Wheel = Assignment & Policy;
export type Command = Wheel & { operation: string };
export type Problem = 'name' | 'default' | 'unsupported' | 'invalid' | 'conflict' | 'unknown';
export type Result = { selected: string } | { error: Problem };
export type Props = Policy & {
  wheels: readonly Assignment[];
  choices?: readonly Design[];
  save: (command: Command) => Promise<Result>;
  operation?: () => string;
  staffList?: string;
  onBack?: React.MouseEventHandler<HTMLAnchorElement>;
};
export const compatible = (d: Design, c: Collection) => d.both || d.stock === c;
const normalize = (name: string) => name.trim().normalize('NFC').toLowerCase();
type Request =
  | { status: 'idle' }
  | { status: 'pending' | 'unknown'; command: Command }
  | { status: 'failed'; error: Problem }
  | { status: 'saved'; id: string };

export function useNamedWheels({
  wheels,
  save: submit,
  collections,
  catalog,
  choices = designs,
  operation = () => crypto.randomUUID(),
}: Props) {
  const [pending, setPending] = useState<Record<string, Wheel>>({});
  const [current, focus] = useState(wheels[0]?.id);
  const [creation, draft] = useState<Wheel>();
  const [request, set] = useState<Request>({ status: 'idle' });
  const busy = useRef(false);
  const creating = !!creation;
  const original = wheels.find((w) => w.id === current) ?? wheels[0];
  const active = creating ? '' : original?.id;
  const wheel = creation ?? pending[active] ?? { ...original, collections, catalog };
  const invalid =
    !normalize(wheel.name ?? '') ||
    wheels.some((w) => w.id !== active && normalize(w.name) === normalize(wheel.name));
  const incompatible = !!wheel.design && !compatible(wheel.design, wheel.collection);
  function choose(id: string) {
    focus(id);
    set({ status: 'idle' });
  }
  function update(item: Wheel) {
    if (item.id) {
      choose(item.id);
      setPending({ ...pending, [item.id]: item });
    } else {
      draft(item);
      set({ status: 'idle' });
    }
  }
  function reset() {
    const revised = { ...pending };
    delete revised[active];
    setPending(revised);
    draft(undefined);
    set({ status: 'idle' });
  }
  function add() {
    const design = wheel.design ?? choices[0];
    update({
      id: '',
      name: '',
      design,
      collection: wheel.collection ?? design.stock,
      collections,
      catalog,
    });
  }
  async function save() {
    if (busy.current || incompatible || (!creation && !pending[active])) return false;

    if (invalid && request.status !== 'unknown') {
      set({ status: 'failed', error: 'name' });
      return false;
    }

    const command =
      request.status === 'unknown'
        ? request.command
        : { ...wheel, name: wheel.name.trim(), operation: operation() };
    busy.current = true;
    set({ status: 'pending', command });
    try {
      const result = await submit(command);

      if ('error' in result) {
        set(
          result.error === 'unknown'
            ? { status: 'unknown', command }
            : { status: 'failed', error: result.error },
        );
        return false;
      }

      reset();
      focus(result.selected);
      set({ status: 'saved', id: result.selected });
      return true;
    } catch {
      set({ status: 'unknown', command });
      return false;
    } finally {
      busy.current = false;
    }
  }
  const locked = request.status === 'pending' || request.status === 'unknown';
  return {
    choices,
    wheels: wheels.map((w) => ({ ...w, collections, catalog })),
    pending,
    active,
    creation,
    creating,
    wheel,
    invalid,
    incompatible,
    request,
    locked,
    choose,
    update,
    reset,
    add,
    save,
  };
}
export type Manager = ReturnType<typeof useNamedWheels>;
