import type { TFunction } from 'i18next';
import type { WheelPicker } from '@/design-system/profile/workspace';
import {
  isPremium,
  isPublishedWheel,
  premium,
  premiumName,
  wheelName,
  type PublishedWheel,
  type PremiumStyle,
} from '@/design-system/profile/styles/catalog';
import type { WheelEdition } from '@/shared/types/wheel';
import { isPaidWheel, usesTeaWheel } from '@/shared/models/wheel';

type SampleFields = Readonly<{
  key: string;
  title: string;
  caption: string;
  teaWheel: boolean;
}>;

type PublishedSample = SampleFields &
  Readonly<{
    kind: 'published';
    style: PremiumStyle | 'lotus';
    edition: PublishedWheel;
  }>;

type TemporarySample = SampleFields &
  Readonly<{
    kind: 'temporary';
    style: PremiumStyle;
  }>;

export type Sample = PublishedSample | TemporarySample;

export function temporaryPreviews(picker: WheelPicker) {
  // Only older menus predate the explicit preview list. Never re-offer a
  // migrated or disabled illustration as a temporary style.
  const modern = picker.options.some(
    (o) => o.composition !== undefined || (isPremium(o.style) && isPublishedWheel(o)),
  );
  return modern ? [] : (picker.previews ?? premium);
}

export function wheelMenu(picker: WheelPicker, edition: WheelEdition | undefined, t: TFunction) {
  const options = picker.options.filter(isPublishedWheel);
  const included = options.filter((option) => !isPaidWheel(option));
  const paid = options.filter(isPaidWheel);
  const previews = temporaryPreviews(picker);
  const order = picker.premiumOrder ?? [...paid.map((option) => option.key), ...previews];
  function active(option: PublishedWheel) {
    if (picker.activeId !== undefined) return option.id === picker.activeId;

    if (!edition) return option.key === 'room';

    return (
      option.key === edition.key &&
      option.style === edition.style &&
      option.artwork_version === edition.artwork_version
    );
  }
  const samples: Sample[] = [];

  for (const option of paid) {
    if (!isPremium(option.style) && option.style !== 'lotus') continue;

    const title = wheelName(option, t);
    samples.push({
      kind: 'published',
      edition: option,
      key: option.key,
      style: option.style,
      title,
      caption: title,
      teaWheel: usesTeaWheel(option),
    });
  }

  for (const style of previews) {
    samples.push({
      kind: 'temporary',
      key: style,
      style,
      title: premiumName(style, t),
      caption: t('styleGallery.' + style),
      teaWheel: false,
    });
  }

  return { included, paid, previews, order, active, samples };
}
