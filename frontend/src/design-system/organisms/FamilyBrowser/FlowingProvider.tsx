import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type Inspection = {
  companion: boolean;
  groupId?: string;
  lastGroupId?: string;
  open: (groupId: string, trigger?: Element) => void;
  close: () => void;
};

const InspectionContext = createContext<Inspection | undefined>(undefined);

export function useFlowingInspection() {
  const value = useContext(InspectionContext);

  if (!value) throw Error('A Flowing hues wheel needs a FlowingProvider');

  return value;
}

type Props = { children: ReactNode; identity?: string; companion?: boolean; onOpen?: () => void };

// Only the wheel and its companion browser share this transient navigation state.
export function FlowingProvider({ children, identity, companion = false, onOpen }: Props) {
  const [scope, setScope] = useState(identity);
  const [groupId, select] = useState<string>();
  const [lastGroupId, remember] = useState<string>();
  const opener = useRef<Element | undefined>(undefined);
  const fallback = useRef<SVGGElement | undefined>(undefined);

  // Reset inspection alone. A wheel change must not remount the draft form.
  if (scope !== identity) {
    setScope(identity);
    select(undefined);
    remember(undefined);
  }

  function open(id: string, trigger?: Element) {
    if (trigger) {
      opener.current = trigger;
      // The wide sector disappears on rotation. Its group survives on both layouts.
      fallback.current =
        trigger instanceof SVGElement
          ? Array.from(
              trigger.ownerSVGElement?.querySelectorAll<SVGGElement>('[data-tier=group]') ?? [],
            ).find((group) => group.dataset.id === id)
          : undefined;
    }

    remember(id);
    select(id);
    onOpen?.();
  }

  function close() {
    select(undefined);
    const target = opener.current?.isConnected ? opener.current : fallback.current;

    if (target?.isConnected && (target instanceof HTMLElement || target instanceof SVGElement)) {
      target.focus({ preventScroll: true });
    }
  }

  useEffect(() => {
    if (!groupId) return;

    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;

      // React can remove the slider or dialog before the event reaches document.
      if (
        event.target instanceof Element &&
        event.target.closest('[data-intensity-popup], [role="dialog"], input[type=range]')
      ) {
        return;
      }

      if (document.querySelector('[data-intensity-popup], [role="dialog"]:not([hidden])')) return;

      const target = opener.current;

      if (target?.closest('[inert]')) return;

      close();
    }

    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [groupId]);

  return (
    <InspectionContext.Provider value={{ groupId, lastGroupId, open, close, companion }}>
      {children}
    </InspectionContext.Provider>
  );
}
