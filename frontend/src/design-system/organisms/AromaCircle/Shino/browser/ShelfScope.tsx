import { createContext, useContext, useState, type ReactNode } from 'react';

const noop = () => {};
type Slot = { element: HTMLDivElement | null; show: () => void };
const SlotContext = createContext<Slot | undefined>(undefined);
const Attach = createContext<((el: HTMLDivElement | null) => void) | undefined>(undefined);
export const useShelf = () => useContext(SlotContext);

export function ShelfScope({ children, show }: { children: ReactNode; show?: () => void }) {
  const [element, attach] = useState<HTMLDivElement | null>(null);
  return (
    <Attach.Provider value={attach}>
      <SlotContext.Provider value={{ element, show: show ?? noop }}>
        {children}
      </SlotContext.Provider>
    </Attach.Provider>
  );
}

export const useShelfMount = () => useContext(Attach);
