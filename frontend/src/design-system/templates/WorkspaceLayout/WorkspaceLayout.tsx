import { classes } from '../../utils/classes';
import type { WorkspaceLayoutProps } from '../../contracts';

import s from '../../styles/components.module.css';

export function WorkspaceLayout({ left, right, className, children }: WorkspaceLayoutProps) {
  return (
    <main className={classes(s.workspace, className)}>
      {left}
      {children}
      {right}
    </main>
  );
}
