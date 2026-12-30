import { useRef, useState } from 'react';
import { AromaTree } from '@/shared/models/wheel';

type Inspection = { id: string; source: AromaTree['raw'] };

export function useInkGroup(tree: AromaTree, compact: boolean) {
  const [inspection, setInspection] = useState<Inspection>();
  const lastChoice = useRef<string | undefined>(undefined);
  const current = compact && inspection?.source === tree.raw;
  const group = current
    ? tree.children
        .flatMap((family) => (family instanceof AromaTree ? family.children : []))
        .find((node) => node.id === inspection.id)
    : undefined;

  if (inspection && !group) setInspection(undefined);

  function remember(id: string) {
    lastChoice.current = id;
  }

  function open(node: AromaTree) {
    remember(node.children[0].id);
    setInspection({ id: node.id, source: tree.raw });
  }

  function close() {
    lastChoice.current = undefined;
    setInspection(undefined);
  }

  return {
    open,
    close,
    remember,
    lastChoice,
    group: group instanceof AromaTree ? group : undefined,
  };
}
