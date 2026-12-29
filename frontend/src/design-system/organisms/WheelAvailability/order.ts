import { useEffect, useRef, useState } from 'react';

export type WheelSection = 'free' | 'premium';
export type WheelOrder = Readonly<{
  section: WheelSection;
  before: readonly string[];
  order: readonly string[];
}>;
export type OrderResult = 'saved' | 'conflict' | 'rejected' | 'unknown';
export type SaveOrder = (move: WheelOrder) => Promise<OrderResult>;

type Display = { status?: OrderResult | 'pending'; description?: string };
type Positions = Partial<Record<WheelSection, readonly string[]>>;

export function useWheelOrder(submit: SaveOrder, refresh: (conflict: boolean) => void) {
  const [positions, setPositions] = useState<Positions>({});
  const [selected, select] = useState<string>();
  const [display, show] = useState<Display>({});
  const page = useRef<HTMLElement>(null);
  const { status } = display;
  const locked = status === 'pending' || status === 'conflict' || status === 'unknown';
  useEffect(() => {
    if (!selected) return;

    function cancel(event: KeyboardEvent) {
      if (event.key === 'Escape') select(undefined);
    }
    document.addEventListener('keydown', cancel);
    return () => document.removeEventListener('keydown', cancel);
  }, [selected]);

  function arrange<T extends { id: string }>(section: WheelSection, rows: T[]) {
    const ids = positions[section];

    if (!ids) return rows;

    const rank = (row: T) => (ids.includes(row.id) ? ids.indexOf(row.id) : ids.length);
    return rows.sort((a, b) => rank(a) - rank(b));
  }

  async function save(move: WheelOrder, id: string, description: string) {
    if (locked) return;

    setPositions({ ...positions, [move.section]: move.order });
    show({ status: 'pending', description });
    requestAnimationFrame(() => {
      const handle = page.current?.querySelector<HTMLButtonElement>(
        '[data-id="' + id + '"] button[aria-pressed]',
      );
      handle?.focus({ preventScroll: true });
      handle?.scrollIntoView?.({ block: 'nearest' });
    });
    let outcome: OrderResult;
    try {
      outcome = await submit(move);
    } catch {
      outcome = 'unknown';
    }

    if (outcome !== 'saved') setPositions(positions);

    show({ status: outcome, description });

    if (outcome === 'conflict') refresh(true);
  }

  function reset() {
    select(undefined);
    show({});
  }
  return { ...display, page, arrange, selected, select, locked, save, reset };
}
