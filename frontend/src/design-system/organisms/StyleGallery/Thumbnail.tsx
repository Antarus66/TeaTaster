import { useTranslation } from 'react-i18next';
import { languageFor } from '@/shared/i18n/format';
import { artwork, isPremium, type TastingStyle } from '@/design-system/profile/styles/catalog';
import type { View } from '@/shared/types/profile';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';

export function samplePath(language: string, style: TastingStyle, view: View, teaWheel = false) {
  if (teaWheel && (isPremium(style) || (style !== 'classic' && view === 'wheel'))) {
    return `/styles/spring-mist-v3/${languageFor(language).key}/${view}/${style}.webp`;
  }

  const file =
    view === 'tower' || (view === 'profile' && style === 'ripple') ? style : artwork[style];
  const version = view === 'wheel' && file === 'mountain' ? 2 : 1;
  return `/styles/spring-mist-v${version}/${languageFor(language).key}/${view}/${file}.webp`;
}
export function Thumbnail({
  style,
  view,
  teaWheel,
}: {
  teaWheel?: boolean;
  style: TastingStyle;
  view: 'tower' | 'wheel';
}) {
  const { i18n } = useTranslation();
  const url = samplePath(i18n.language, style, view, teaWheel);
  return (
    <span aria-hidden="true" className={s.art} style={{ backgroundImage: 'url(' + url + ')' }} />
  );
}
