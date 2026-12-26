import React from 'react';
import { useTranslation } from 'react-i18next';

import { LanguageIcon, MenuItem, MenuTrigger, Tooltip } from '@/design-system/overlays';
import { Menu } from '@/design-system';
import { languages, selectLanguage } from '@/shared/i18n';

const LangControls: React.FC = () => {
  const { t, i18n } = useTranslation();
  const label = t('navbar.change-language');
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const openMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = () => {
    setAnchorEl(null);
  };

  const languageOptions = languages.map((lang) => {
    const changeLanguage = () => {
      closeMenu();
      selectLanguage(lang);
    };

    return (
      <MenuItem selected={lang === i18n.language} key={lang} onClick={changeLanguage}>
        {lang.toUpperCase()}
      </MenuItem>
    );
  });

  return (
    <>
      <Tooltip title={label}>
        <MenuTrigger size="small" aria-label={label} color="inherit" onClick={openMenu}>
          <LanguageIcon fontSize="small" />
        </MenuTrigger>
      </Tooltip>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        MenuListProps={{ 'aria-label': label }}
      >
        {languageOptions}
      </Menu>
    </>
  );
};

export default LangControls;
