import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Input, Text } from '@/design-system';
import type {
  GrantPage,
  Matrix,
  MembershipAdministrationApi,
  Versioned,
} from '@/features/memberships/types/administration.types';
import styles from '@/features/memberships/components/MembershipAdministration/MembershipAdministration.module.css';
import { GrantEditor } from '@/features/memberships/components/GrantEditor/GrantEditor';
import { GrantsTable } from '@/features/memberships/components/GrantsTable/GrantsTable';

type Props = { api: MembershipAdministrationApi };
export function Grants({ api }: Props) {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const [plans, setPlans] = useState<Matrix['plans']>([]);
  const [editing, setEditing] = useState<string>();
  const [showCreate, setShowCreate] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<GrantPage>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const request = ++sequence.current;
    setBusy(true);
    try {
      const [data, available] = await Promise.all([api.readGrants(search, page), api.readPlans()]);

      if (request === sequence.current) {
        setPlans(available);
        setNow(Date.now());
        setResult(data);
        setError(false);
      }
    } catch {
      if (request === sequence.current) setError(true);
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }, [api, search, page]);
  useEffect(() => {
    let active = true;
    const currentSequence = sequence;
    queueMicrotask(() => {
      if (active) void load();
    });
    return () => {
      active = false;
      currentSequence.current++;
    };
  }, [load]);
  function updateSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.currentTarget.value);
    setPage(1);
    setResult(undefined);
  }
  function previous() {
    setPage((value) => Math.max(1, value - 1));
  }
  function next() {
    setPage((value) => value + 1);
  }
  async function revoke(id: string) {
    const request = ++sequence.current;
    setBusy(true);
    try {
      await api.revokeGrant(id);

      if (request === sequence.current) await load();
    } catch {
      if (request === sequence.current) {
        setError(true);
        setBusy(false);
      }
    }
  }
  function create() {
    setShowCreate(true);
    setEditing(undefined);
  }
  function replace(id: string) {
    setEditing(id);
    setShowCreate(false);
  }
  function finish() {
    setEditing(undefined);
    setShowCreate(false);
    void load();
  }
  const selected = result?.results.find((grant) => grant.id === editing);
  const rows =
    result?.results.map((grant) => {
      const active =
        !grant.revoked_at &&
        Date.parse(grant.starts_at) <= now &&
        (!grant.ends_at || Date.parse(grant.ends_at) > now);
      const state = grant.revoked_at
        ? 'revoked'
        : Date.parse(grant.starts_at) > now
          ? 'scheduled'
          : active
            ? 'active'
            : 'expired';
      return {
        id: grant.id,
        member: grant.member,
        plan: grant.plan,
        until: grant.ends_at
          ? new Date(grant.ends_at).toLocaleDateString(
              i18n.language === 'ua' ? 'uk-UA' : i18n.language,
            )
          : t('membershipAdmin.lifetime'),
        status: t('membershipAdmin.' + state),
        canRevoke: !busy && !grant.revoked_at,
      };
    }) ?? [];
  return (
    <>
      {(showCreate || selected) && (
        <GrantEditor
          key={editing ?? 'new'}
          api={api}
          plans={plans}
          grant={selected}
          done={finish}
        />
      )}
      <div className={styles.grantSearch}>
        <Input
          aria-label={t('membershipAdmin.findMember')}
          placeholder={t('membershipAdmin.findMember')}
          value={search}
          onChange={updateSearch}
        />
        <Button onClick={create}>{t('membershipAdmin.newGrant')}</Button>
      </div>
      {error && (
        <Alert>
          {t('membershipAdmin.loadError')} <Button onClick={load}>{t('ui.retry')}</Button>
        </Alert>
      )}
      {busy && <Text role="status">{t('ui.loading')}</Text>}
      {result && (
        <>
          <GrantsTable
            caption={t('membershipAdmin.grants')}
            headings={[
              t('membershipAdmin.member'),
              t('membershipAdmin.plan'),
              t('membershipAdmin.until'),
              t('membershipAdmin.status'),
              t('membershipAdmin.actions'),
            ]}
            rows={rows}
            revokeLabel={t('membershipAdmin.revoke')}
            replaceLabel={t('membershipAdmin.replace')}
            replace={replace}
            emptyLabel={t('membershipAdmin.noMembers')}
            revoke={revoke}
          />
          <div className={styles.actions}>
            <Button disabled={busy || page <= 1} onClick={previous}>
              {t('membershipAdmin.previous')}
            </Button>
            <Text>{page}</Text>
            <Button disabled={busy || page * result.page_size >= result.total} onClick={next}>
              {t('membershipAdmin.next')}
            </Button>
          </div>
        </>
      )}
    </>
  );
}
