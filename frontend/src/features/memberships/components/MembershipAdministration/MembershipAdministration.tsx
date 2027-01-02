import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Heading, Input, Select, Text } from '@/design-system';
import { GrantsTable } from '@/features/memberships/components/GrantsTable/GrantsTable';
import { PlanMatrix } from '@/features/memberships/components/PlanMatrix/PlanMatrix';
import type {
  GrantPage,
  Matrix,
  MembershipAdministrationApi,
  Versioned,
} from '@/features/memberships/types/administration.types';
import styles from '@/features/memberships/components/MembershipAdministration/MembershipAdministration.module.css';

type Props = { api: MembershipAdministrationApi };
function Features({ api }: Props) {
  const { t } = useTranslation();
  const [snapshot, setSnapshot] = useState<Versioned<Matrix>>();
  const [draft, setDraft] = useState<Matrix>();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const request = ++sequence.current;
    setBusy(true);
    try {
      const result = await api.readMatrix();

      if (request !== sequence.current) return;

      setSnapshot(result);
      setDraft(result.data);
      setStatus('');
    } catch {
      if (request === sequence.current) setStatus('membershipAdmin.loadError');
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }, [api]);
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
  function change(feature: string, key: string, enabled: boolean) {
    setDraft(
      (current) =>
        current && {
          ...current,
          plans: current.plans.map((plan) =>
            plan.key === key
              ? {
                  ...plan,
                  benefits: enabled
                    ? [...plan.benefits, feature]
                    : plan.benefits.filter((name) => name !== feature),
                }
              : plan,
          ),
        },
    );
    setStatus('');
  }
  function discard() {
    setDraft(snapshot?.data);
    setStatus('');
  }
  async function save() {
    if (!snapshot || !draft || busy) return;

    const request = ++sequence.current;
    setBusy(true);
    try {
      const result = await api.saveMatrix(
        { plans: draft.plans.map(({ key, benefits }) => ({ key, benefits })) },
        snapshot.tag,
      );

      if (request !== sequence.current) return;

      setSnapshot(result);
      setDraft(result.data);
      setStatus('membershipAdmin.saved');
    } catch {
      if (request === sequence.current) setStatus('membershipAdmin.saveError');
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }

  if (!draft || !snapshot) {
    return (
      <>
        <Text role="status">{t(status || 'ui.loading')}</Text>
        {status && <Button onClick={load}>{t('ui.retry')}</Button>}
      </>
    );
  }

  const features = draft.features.map((key) => ({
    key,
    label: key === 'premium_wheels' ? t('membership.premiumWheels') : key,
    enabled: Object.fromEntries(draft.plans.map((plan) => [plan.key, plan.benefits.includes(key)])),
  }));
  const plans = draft.plans.map(({ key, name }) => ({ key, label: name }));
  return (
    <>
      <Text>{t('membershipAdmin.applyExisting')}</Text>
      <PlanMatrix
        caption={t('membershipAdmin.benefits')}
        featureLabel={t('membershipAdmin.feature')}
        searchLabel={t('membershipAdmin.findFeature')}
        saveLabel={t('membershipAdmin.save')}
        discardLabel={t('membershipAdmin.discard')}
        emptyLabel={t('membershipAdmin.noFeatures')}
        query={query}
        plans={plans}
        features={features}
        dirty={JSON.stringify(draft) !== JSON.stringify(snapshot.data)}
        busy={busy}
        message={status ? t(status) : undefined}
        search={setQuery}
        change={change}
        save={save}
        discard={discard}
      />
      {status === 'membershipAdmin.saveError' && (
        <Button onClick={load}>{t('membershipAdmin.reload')}</Button>
      )}
    </>
  );
}
function Grants({ api }: Props) {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const [now] = useState(Date.now);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<GrantPage>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const request = ++sequence.current;
    setBusy(true);
    try {
      const data = await api.readGrants(search, page);

      if (request === sequence.current) {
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
      <Input
        aria-label={t('membershipAdmin.findMember')}
        placeholder={t('membershipAdmin.findMember')}
        value={search}
        onChange={updateSearch}
      />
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
export function MembershipAdministration({ api }: Props) {
  const { t } = useTranslation();
  const [section, setSection] = useState('plans');
  function choose(event: ChangeEvent<HTMLSelectElement>) {
    setSection(event.currentTarget.value);
  }
  return (
    <main className={styles.layout}>
      <Heading level={1}>{t('membershipAdmin.title')}</Heading>
      <Select aria-label={t('membershipAdmin.section')} value={section} onChange={choose}>
        <option value="plans">{t('membershipAdmin.plans')}</option>
        <option value="grants">{t('membershipAdmin.grants')}</option>
      </Select>
      {section === 'plans' ? <Features api={api} /> : <Grants api={api} />}
    </main>
  );
}
