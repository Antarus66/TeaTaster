import { publicIdentity } from '@/shared/constants';
import { useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Drawer } from '@/design-system/overlays';
import { Button, IconButton, LegalLinks, NavigationItem } from '@/design-system';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

type HeaderProps = {
  pathname: string;
  session: 'member' | 'guest' | 'unknown';
  link?: React.ElementType<{
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick: React.MouseEventHandler<HTMLAnchorElement>;
  }>;
  children?: React.ReactNode;
  account?: (navigate: React.MouseEventHandler<HTMLAnchorElement>) => React.ReactNode;
  ready?: boolean;
  start?: () => void;
  onOfflineSettings?: () => void;
};

export function SiteHeader({
  pathname,
  session,
  link: Link = 'a',
  children,
  account,
  ready,
  start,
  onOfflineSettings,
}: HeaderProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const currentPage = pathname === '/trash' ? '/' : pathname;
  const member = session === 'member';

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
    start?.();
  };

  return (
    <header className={`bar ${navigationStyles.bar}`}>
      <IconButton glyph="Menu" aria-expanded={open} aria-label={t('ui.menu')} onClick={openMenu} />
      {brand}
      {children}
      {account?.(navigateSettings)}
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
          {session === 'guest' && (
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
