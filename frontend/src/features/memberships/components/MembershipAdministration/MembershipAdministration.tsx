import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InvitationManagement } from '@/features/memberships/components/InvitationManagement/InvitationManagement';
import { Heading, Tabs, TabPanel } from '@/design-system';
import type { MembershipAdministrationApi } from '@/features/memberships/types/administration.types';
import { Features } from '@/features/memberships/components/MembershipAdministration/Features';
import { Grants } from '@/features/memberships/components/MembershipAdministration/Grants';
import styles from '@/features/memberships/components/MembershipAdministration/MembershipAdministration.module.css';

type Props = { api: MembershipAdministrationApi };
export function MembershipAdministration({ api }: Props) {
  const { t } = useTranslation();
  const [section, setSection] = useState('plans');
  const id = useId();
  const items = ['plans', 'grants', 'invitations'].map((value) => ({
    value,
    label: t('membershipAdmin.' + value),
  }));
  return (
    <main className={styles.layout}>
      <Heading level={1}>{t('membershipAdmin.title')}</Heading>
      <Tabs
        id={id}
        placement="panel"
        label={t('membershipAdmin.section')}
        items={items}
        value={section}
        onChange={setSection}
      />
      <TabPanel id={id} value={section} className={styles.panel}>
        {section === 'plans' ? (
          <Features api={api} />
        ) : section === 'grants' ? (
          <Grants api={api} />
        ) : (
          <InvitationManagement api={api} />
        )}
      </TabPanel>
    </main>
  );
}
