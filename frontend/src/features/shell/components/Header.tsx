import { publicIdentity } from '@/shared/constants';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { Drawer } from '@/design-system/overlays';
import { Button, IconButton, LegalLinks, NavigationItem } from '@/design-system';
import { LoginControls, useSession } from '@/features/account';
import { useDraft } from '@/features/tasting';
import { ProfileHeaderSlot } from '@/design-system/profile/header';

import Privacy from '@/features/shell/components/Privacy';
import LangControls from '@/features/shell/components/LangControls';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

export default function Header() {
  const { t } = useTranslation();
  const { user, failed, checking } = useSession();
  const { ready, start } = useDraft();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const currentPage = router.pathname === '/trash' ? '/' : router.pathname;
  const sessionResolved = user !== undefined && !failed && !checking;

  const closeMenu = () => setOpen(false);

  const brand = (
    <Link className={`brand ${navigationStyles.brand}`} href="/" onClick={closeMenu}>
      {publicIdentity.displayName}
    </Link>
  );

  const link = (href: '/' | '/collection' | '/account', label: string) => {
    return (
      <Link
        href={href}
        aria-current={currentPage === href ? 'page' : undefined}
        onClick={closeMenu}
      >
        {!sessionResolved || !user ? (
          label
        ) : href === '/account' ? (
          <NavigationItem memberName={user.name} label={label} />
        ) : (
          <NavigationItem icon={href === '/' ? 'History' : 'Leaf'} label={label} />
        )}
      </Link>
    );
  };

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
      {!checking && <LoginControls className={`profile ${navigationStyles.profile}`} />}
      <Drawer
        open={open}
        onClose={closeMenu}
        slotProps={{
          paper: { className: `drawer ${navigationStyles.drawer}` },
          backdrop: { sx: { backgroundColor: 'var(--tt-color-scrim)' } },
        }}
      >
        <nav aria-label={t('ui.menu')}>
          <div className={`bar ${navigationStyles.bar}`}>
            <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={closeMenu} />
            {brand}
          </div>
          {link('/', t(sessionResolved && user ? 'ui.tastings' : 'ui.home'))}
          {sessionResolved && user && link('/collection', t('ui.myTeas'))}
          {sessionResolved && user && link('/account', t('memberAccount.title'))}
          {sessionResolved && user === null && (
            <Button disabled={!ready} onClick={startTasting}>
              {t('degustation.start-degustation')}
            </Button>
          )}
          {sessionResolved && <Privacy />}
          <LegalLinks />
        </nav>
      </Drawer>
    </header>
  );
}
