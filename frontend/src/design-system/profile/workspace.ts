import type { ComponentType, ReactNode } from 'react';

import type { PanelProps, ProfileData, ProfileRoute, SceneProps } from '@/shared/types/profile';

import type { WheelEdition, WheelOption, WheelPreviewKey } from '@/shared/types/wheel';

export type WheelPicker = Readonly<{
  options: readonly WheelOption[];
  activeId?: number;
  previews?: readonly WheelPreviewKey[];
  premiumOrder?: readonly string[];
  refresh?: () => Promise<boolean>;
  choose: (option: WheelOption) => void;
}>;

export type WorkspaceProps = Readonly<
  ProfileRoute & {
    identity: string;
    edition?: WheelEdition;
    revision?: number;
    picker?: WheelPicker;
    data: ProfileData;
    title: string;
    onInspect?: () => void;
    facts?: string;
    current?: number;
    Scene: ComponentType<SceneProps>;
    Panel: ComponentType<PanelProps>;
    // Keep the form mounted. Only mount the editable circle while active.
    children: (active: boolean) => ReactNode;
  }
>;
