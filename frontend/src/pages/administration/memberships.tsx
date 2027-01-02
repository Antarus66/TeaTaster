import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert } from '@/design-system';
import { useSession } from '@/features/account';
import { MembershipAdministration, membershipAdministrationApi } from '@/features/memberships';
import { Layout } from '@/features/shell';

function AdminForOwner() {
  const api = useMemo(() => membershipAdministrationApi(), []);
  return <MembershipAdministration api={api} />;
}

export default function AdministrationMemberships() {
  const { user, failed, checking } = useSession();
  const { t } = useTranslation();
  const permitted = user?.role === 'admin';
  const visible = permitted && !failed && !checking;
  return (
    <Layout>
      {permitted && (
        <div hidden={!visible}>
          <AdminForOwner key={user.id} />
        </div>
      )}
      {!visible && (
        <main>
          <Alert role="status">
            {t(
              checking
                ? 'ui.loading'
                : failed
                  ? 'membershipAdmin.loadError'
                  : 'membershipAdmin.unavailable',
            )}
          </Alert>
        </main>
      )}
    </Layout>
  );
}
