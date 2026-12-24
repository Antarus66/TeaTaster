import React from 'react';
import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Heading({
  level = 2,
  size = level === 1 ? 'page' : 'panel',
  wordmark = size === 'brand',
  className,
  ...props
}: C.HeadingProps) {
  return React.createElement('h' + level, {
    className: classes(s.heading, s['size_' + size], wordmark && s.wordmark, className),
    ...props,
  });
}
