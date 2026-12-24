import { Drawer } from '@/design-system/overlays';
import { Button, IconButton, NavigationItem } from '@/design-system';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useSession } from '@/features/account';
import Privacy from '../Privacy/Privacy';
import LangControls from '../LangControls/LangControls';
import { useDraft } from '@/features/tasting';
import { LoginControls } from '@/features/account';

import { ProfileHeaderSlot } from '@/design-system/profile/header';

export default function Header() {
  const { t } = useTranslation(),
    { user, failed } = useSession(),
    { ready, start } = useDraft(),
    router = useRouter();
  const [open, set] = useState(false);
  const brand = (
    <Link className="brand" href="/" onClick={() => set(false)}>
      Tea Taster
    </Link>
  );
  const link = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={
        (router.pathname === '/trash' ? '/' : router.pathname) === href ? 'page' : undefined
      }
      onClick={() => set(false)}
    >
      {user ? <NavigationItem icon={href === '/' ? 'History' : 'Leaf'} label={label} /> : label}
    </Link>
  );
  return (
    <header className="bar">
      <IconButton
        glyph="Menu"
        aria-expanded={open}
        aria-label={t('ui.menu')}
        onClick={() => set(true)}
      />
      {brand}
      <ProfileHeaderSlot />
      <LangControls />
      <LoginControls className="profile" />
      <Drawer
        open={open}
        onClose={() => set(false)}
        slotProps={{
          paper: { className: 'drawer' },
          backdrop: { sx: { backgroundColor: 'var(--tt-color-scrim)' } },
        }}
      >
        <nav aria-label={t('ui.menu')}>
          <div className="bar">
            <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={() => set(false)} />
            {brand}
          </div>
          {link('/', t(user ? 'ui.tastings' : 'ui.home'))}
          {user && !failed
            ? link('/collection', t('ui.myTeas'))
            : user === null &&
              !failed && (
                <Button
                  disabled={!ready}
                  onClick={() => {
                    set(false);
                    start();
                  }}
                >
                  {t('degustation.start-degustation')}
                </Button>
              )}
          {user !== undefined && !failed && <Privacy />}
        </nav>
      </Drawer>
    </header>
  );
}
