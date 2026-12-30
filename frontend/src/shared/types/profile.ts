import type { Intensity, Measurement } from '@/shared/types/tasting';
import type { AromaTree } from '@/shared/models/wheel';

// The untracked session has no number. A zero is never a view identity.
export type ProfileGroup = Readonly<{
  number?: number;
  picks: readonly string[];
  intensities?: Readonly<Partial<Record<string, Intensity>>>;
  fields: readonly Measurement[];
}>;

export type ProfileData = Readonly<{
  tree: AromaTree | null;
  tracking: boolean;
  groups: readonly ProfileGroup[];
}>;

export type ProfilePoint = Readonly<{
  id: string;
  number?: number;
  recorded?: Intensity;
  level: Intensity;
  angle: number;
  radius: number;
  x: number;
  y: number;
  z: number;
}>;

export type View = 'wheel' | 'profile' | 'tower';
export type PanelTab = 'table' | 'infusions';

export type Selection =
  | { readonly kind: 'all' }
  | { readonly kind: 'group'; readonly number: number }
  | { readonly kind: 'aroma'; readonly id: string }
  | { readonly kind: 'cell'; readonly id: string; readonly number?: number };

export type ProfileState = Readonly<{
  view: View;
  panel: PanelTab;
  selection: Selection;
  mesh?: boolean;
  names: boolean;
  infusions: boolean;
}>;

export type ProfileEvent =
  | { type: 'view'; view: View }
  | { type: 'panel'; panel: PanelTab }
  | { type: 'select'; selection: Selection }
  | { type: 'names' | 'infusions' | 'mesh' };

export type ProfileProps = Readonly<{
  data: ProfileData;
  state: ProfileState;
  dispatch: (event: ProfileEvent) => void;
}>;

export type PanelProps = ProfileProps &
  Readonly<{
    mode: ProfileRoute['mode'];
    title: string;
    facts?: string;
  }>;

export type SceneProps = ProfileProps &
  Readonly<{
    mode?: ProfileRoute['mode'];
    guidance?: 'profile.trackForEvolution' | 'profile.addSecondInfusion';
    // Resting wheel bounds in viewport CSS pixels. Fit the SVG here at time zero.
    wheelRect?: DOMRectReadOnly;
    onRest?: (view: View) => void;
  }>;

export type ProfileRoute =
  | {
      mode: 'live';
      pending: boolean;
      onCurrent: (number: number) => void;
      onFilter?: never;
    }
  | {
      mode: 'review';
      onFilter: (number?: number) => void;
      onCurrent?: never;
      pending?: never;
    };
