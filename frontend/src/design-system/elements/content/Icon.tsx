import {
  GripVertical,
  Lock,
  ArchiveRestore,
  Funnel,
  History,
  Leaf,
  Menu,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { ComponentPropsWithRef as Props } from 'react';

import type * as C from '@/design-system/contracts';

const glyphs = {
  GripVertical,
  Lock,
  ArchiveRestore,
  Funnel,
  History,
  Leaf,
  Menu,
  Pencil,
  Trash2,
  X,
};

export function Icon({ glyph, ...props }: Props<'span'> & { glyph?: C.Glyph }) {
  if (glyph) {
    const Shape = glyphs[glyph];
    return <Shape aria-hidden="true" size={20} strokeWidth={1.75} />;
  }

  return <span aria-hidden="true" {...props} />;
}
