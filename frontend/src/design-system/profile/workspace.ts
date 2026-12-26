import type { ComponentType, ReactNode } from 'react';

import type { PanelProps, ProfileData, ProfileRoute, SceneProps } from '@/shared/types/profile';

export type WorkspaceProps = Readonly<
  ProfileRoute & {
    identity: string;
    data: ProfileData;
    title: string;
    facts?: string;
    current?: number;
    Scene: ComponentType<SceneProps>;
    Panel: ComponentType<PanelProps>;
    // Keep the form mounted. Only mount the editable circle while active.
    children: (active: boolean) => ReactNode;
  }
>;
