import React, { type ComponentPropsWithRef as Props } from 'react';
import { classes } from './atoms';
import type { WorkspaceLayoutProps } from './contracts';
import s from './components.module.css';
import scroll from './Scroll.module.css';
export { default as Menu } from '@mui/material/Menu';
export { default as Dialog } from '@mui/material/Dialog';
export function Panel({
  variant,
  className,
  ...props
}: Props<'section'> & { variant?: 'scroll' }) {
  const panel = variant === 'scroll' ? scroll.panel : classes(s.surface, s.panel);
  return <section className={classes(panel, className)} {...props} />;
}
export function RecordCard({ className, ...props }: Props<'article'>) {
  return <article className={classes(s.surface, s.record, className)} {...props} />;
}
export function ActionRow({ className, ...props }: Props<'div'>) {
  return <div className={classes(s.row, className)} {...props} />;
}
export function ListingLayout({ className, ...props }: Props<'main'>) {
  return <main className={classes(s.listing, className)} {...props} />;
}
export function WorkspaceLayout({ left, right, className, children }: WorkspaceLayoutProps) {
  return (
    <main className={classes(s.workspace, className)}>
      {left}
      {children}
      {right}
    </main>
  );
}
