import { createContext, type RefObject } from 'react';

// The stage and gallery each supply their own localized wheel print.
export const ShinoSections = createContext<RefObject<SVGGElement | null> | undefined>(undefined);
