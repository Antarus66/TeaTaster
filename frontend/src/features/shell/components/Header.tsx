import { publicIdentity } from '@/shared/constants';
import { useState, type MouseEvent } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { Drawer } from '@/design-system/overlays';
import { Button, IconButton, LegalLinks, NavigationItem } from '@/design-system';
import { LoginControls, useSession } from '@/features/account';
import { useDraft } from '@/features/tasting';
import { ProfileHeaderSlot } from '@/design-system/profile/header';

import LangControls from '@/features/shell/components/LangControls';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

type HeaderProps = {
  offlineSettings?: boolean;
  onOfflineSettings?: () => void;
};

export default function Header({ offlineSettings, onOfflineSettings }: HeaderProps) {
  const { t } = useTranslation();
  const { user, failed, checking } = useSession();
  const { ready, start } = useDraft();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const pathname = offlineSettings ? '/settings' : router.pathname;
  const currentPage = pathname === '/trash' ? '/' : pathname;
  const sessionResolved = user !== undefined && !failed && !checking;
  const member = sessionResolved && !!user;

  const closeMenu = () => setOpen(false);

  const navigateSettings = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    closeMenu();

    if (!navigator.onLine && onOfflineSettings) {
      event.preventDefault();
      onOfflineSettings();
    }
  };

  const brand = (
    <Link className={`brand ${navigationStyles.brand}`} href="/" onClick={closeMenu}>
      {publicIdentity.displayName}
    </Link>
  );

  const openMenu = () => setOpen(true);

  const startTasting = () => {
    setOpen(false);
    start();
  };

  return (
    <header className={`bar ${navigationStyles.bar}`}>
      <IconButton glyph="Menu" aria-expanded={open} aria-label={t('ui.menu')} onClick={openMenu} />
      {brand}
      <ProfileHeaderSlot />
      <LangControls />
      {!checking && (
        <LoginControls
          className={`profile ${navigationStyles.profile}`}
          currentPage={currentPage}
          onNavigateSettings={navigateSettings}
        />
      )}
      <Drawer
        open={open}
        onClose={closeMenu}
        slotProps={{
          paper: { className: `drawer ${navigationStyles.drawer}`, 'aria-label': t('ui.menu') },
          backdrop: { sx: { backgroundColor: 'var(--tt-color-scrim)' } },
        }}
      >
        <nav aria-label={t('ui.menu')}>
          <div className={`bar ${navigationStyles.bar}`}>
            <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={closeMenu} />
            {brand}
          </div>
          <Link
            href="/"
            aria-current={currentPage === '/' ? 'page' : undefined}
            onClick={closeMenu}
          >
            {member ? <NavigationItem icon="History" label={t('ui.tastings')} /> : t('ui.home')}
          </Link>
          {member && (
            <Link
              href="/collection"
              aria-current={currentPage === '/collection' ? 'page' : undefined}
              onClick={closeMenu}
            >
              <NavigationItem icon="Leaf" label={t('ui.myTeas')} />
            </Link>
          )}
          {sessionResolved && user === null && (
            <>
              <Button disabled={!ready} onClick={startTasting}>
                {t('degustation.start-degustation')}
              </Button>
              <Link
                href="/settings"
                aria-current={currentPage === '/settings' ? 'page' : undefined}
                onClick={navigateSettings}
              >
                {t('settings.title')}
              </Link>
            </>
          )}
          <div className={navigationStyles.documents}>
            <LegalLinks layout="drawer" />
          </div>
        </nav>
      </Drawer>
    </header>
  );
}
