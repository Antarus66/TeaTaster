import { useTranslation } from 'react-i18next';
import { languageFor } from '@/shared/i18n/format';
import { artwork, type TastingStyle } from '@/design-system/profile/styles/catalog';
import type { View } from '@/shared/types/profile';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';

export function samplePath(language: string, style: TastingStyle, view: View) {
  const file =
    view === 'tower' || (view === 'profile' && style === 'ripple') ? style : artwork[style];
  const version = view === 'wheel' && file === 'mountain' ? 2 : 1;
  return `/styles/spring-mist-v${version}/${languageFor(language).key}/${view}/${file}.webp`;
}
export function Thumbnail({ style, view }: { style: TastingStyle; view: 'tower' | 'wheel' }) {
  const { i18n } = useTranslation();
  const url = samplePath(i18n.language, style, view);
  return (
    <span aria-hidden="true" className={s.art} style={{ backgroundImage: 'url(' + url + ')' }} />
  );
}
