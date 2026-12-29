import type { Design } from '@/design-system/wheels';
import type { Collection } from '@/design-system/organisms/NamedWheels/state';
import { Heading } from '@/design-system';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import {
  flowingTree,
  profileTree,
  shinoTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { useSquare } from '@/shared/hooks';
import { useLabels } from '@/design-system/organisms/NamedWheels/labels';
import s from '@/design-system/organisms/NamedWheels/NamedWheels.module.css';

function Print({ design, collection }: { design: Design; collection: Collection }) {
  const { ref, size } = useSquare();
  const style = design.style;
  const tree = collection === 'TeaRoom' ? profileTree : style === 'shino' ? shinoTree : flowingTree;
  const face =
    style === 'minimalist'
      ? 'flowing'
      : style === 'citrus' || style === 'cloudy-mountains'
        ? style
        : undefined;
  return (
    <div ref={ref} className={s.print} aria-hidden="true">
      <AppearanceContext.Provider value={{ style, face }}>
        {size > 0 && <AromaCircle width={size} aromaTree={tree} miniature locked />}
      </AppearanceContext.Provider>
    </div>
  );
}

export function Sample({
  b,
}: {
  b: { design: Design; collection: Collection; incompatible: boolean };
}) {
  const l = useLabels();
  return (
    <figure className={s.sample} data-preview={b.design.style} data-collection={b.collection}>
      {b.incompatible ? (
        <p>{l.unsupported}</p>
      ) : (
        <Print design={b.design} collection={b.collection} />
      )}
      <figcaption>
        <Heading level={2} size="card">
          {b.design.name} · {b.collection}
        </Heading>
        <span>{b.collection === 'TeaWheel' ? l.wheel : l.room}</span>
      </figcaption>
    </figure>
  );
}
