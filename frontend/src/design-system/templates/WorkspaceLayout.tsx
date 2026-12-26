import { classes } from '@/design-system/utils/classes';
import type { WorkspaceLayoutProps } from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function WorkspaceLayout({ left, right, className, children }: WorkspaceLayoutProps) {
  return (
    <main className={classes(s.workspace, className)}>
      {left}
      {children}
      {right}
    </main>
  );
}
