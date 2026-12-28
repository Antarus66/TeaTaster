import { createContext, useContext } from 'react';

import type { Draft } from '@/features/tasting/models/draft';

type State = {
  ready: boolean;
  draft?: Draft;
  choosing?: boolean;
  retryStorage?: () => void;
  clear?: (draft: Draft) => Promise<void>;
  start: (tea?: number, leaf?: string) => void;
  edit: (change: (d: Draft) => Draft, stillCurrent?: () => boolean) => Promise<boolean>;
  acknowledge: (id: string, revision: number, result: number) => Promise<void>;
  resume: () => void;
};

export const DraftContext = createContext<State>({
  acknowledge: async () => {},
  ready: false,
  start: () => {},
  edit: async () => false,
  resume: () => {},
});

export const useDraft = () => useContext(DraftContext);
