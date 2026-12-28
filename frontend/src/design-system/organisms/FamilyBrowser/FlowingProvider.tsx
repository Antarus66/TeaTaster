import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import {
  AppearanceContext,
  drawing,
  useAppearance,
} from '@/design-system/profile/styles/appearance';
import { wheelFocusContext } from '@/design-system/organisms/AromaCircle/categories/useWheelFocus';
import { ShelfScope } from '@/design-system/organisms/AromaCircle/Shino/browser/ShelfScope';
import {
  wheelPresentation,
  type CategoryDestination,
} from '@/design-system/organisms/AromaCircle/categories/presentation';
import { familyDrawing } from '@/shared/models/wheel';
import type { WheelEdition } from '@/shared/types/wheel';

type Inspection = {
  list: boolean;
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

type Props = {
  children: ReactNode | ((destination: CategoryDestination) => ReactNode);
  width: number;
  identity?: string;
  preview?: { edition?: WheelEdition };
  onOpen?: () => void;
};

// Resolve the panel from the same displayed artwork and diameter as the circle.
export function FlowingProvider({ children, width, identity, preview, onOpen }: Props) {
  const appearance = useAppearance();
  const style = preview ? (drawing(preview.edition, 'live') ?? 'classic') : appearance.style;
  const face = preview ? familyDrawing(preview.edition) : appearance.face;
  const { destination } = wheelPresentation(style, width, { face });
  const list = destination === 'list';
  const key = [identity, style, face, destination === 'none'].join(':');
  const [scope, setScope] = useState(key);
  const [groupId, select] = useState<string>();
  const [lastGroupId, remember] = useState<string>();
  const focused = useRef<Element | null>(null);
  const opener = useRef<Element | undefined>(undefined);
  const fallback = useRef<SVGGElement | undefined>(undefined);

  // Reset inspection alone. A wheel change must not remount the draft form.
  if (scope !== key) {
    setScope(key);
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

    if (list) onOpen?.();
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

  const content = typeof children === 'function' ? children(destination) : children;

  return (
    <InspectionContext.Provider value={{ groupId, lastGroupId, open, close, list }}>
      <wheelFocusContext.Provider value={focused}>
        {preview ? (
          <AppearanceContext.Provider value={{ style, face }}>
            <ShelfScope>{content}</ShelfScope>
          </AppearanceContext.Provider>
        ) : (
          content
        )}
      </wheelFocusContext.Provider>
    </InspectionContext.Provider>
  );
}
