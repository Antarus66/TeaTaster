import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DialogActions, DialogContent, DialogTitle, MenuItem } from '@/design-system/overlays';
import * as D from '@/design-system';

import { BrewingSummary, ChipList, Rating } from '@stories/catalog/Molecules.stories';

const meta = { title: 'Organisms' };

export default meta;

export function Panel() {
  const { t } = useTranslation();

  return (
    <D.Panel>
      <D.Heading>{t('ui.selections')}</D.Heading>
      <ChipList />
    </D.Panel>
  );
}

export function RecordCard() {
  return (
    <D.RecordCard>
      <D.Heading size="card">Da Hong Pao</D.Heading>
      <Rating />
      <BrewingSummary />
      <ChipList />
    </D.RecordCard>
  );
}

export function ActionRow() {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      <D.Button>{t('ui.cancel')}</D.Button>
      <D.Button variant="primary">{t('ui.confirm')}</D.Button>
    </D.ActionRow>
  );
}

export function Menu() {
  const { t } = useTranslation();
  const [anchor, set] = useState<HTMLElement | null>(null);

  return (
    <>
      <D.Button aria-haspopup="menu" aria-expanded={!!anchor} onClick={(e) => set(e.currentTarget)}>
        {t('ui.menu')}
      </D.Button>
      <D.Menu anchorEl={anchor} open={!!anchor} onClose={() => set(null)}>
        <MenuItem onClick={() => set(null)}>{t('ui.history')}</MenuItem>
        <MenuItem onClick={() => set(null)}>{t('ui.myTeas')}</MenuItem>
      </D.Menu>
    </>
  );
}

export function Dialog() {
  const { t } = useTranslation();
  const [open, set] = useState(false);

  return (
    <>
      <D.Button onClick={() => set(true)}>{t('ui.confirmSave')}</D.Button>
      <D.Dialog open={open} aria-labelledby="confirm-title" onClose={() => set(false)}>
        <DialogTitle id="confirm-title">{t('ui.confirmSave')}</DialogTitle>
        <DialogContent>{t('ui.details')}</DialogContent>
        <DialogActions>
          <D.Button onClick={() => set(false)}>{t('ui.cancel')}</D.Button>
        </DialogActions>
      </D.Dialog>
    </>
  );
}
