import { Button, Alert, ListingLayout, ActionRow } from '../../design-system';
import { useTranslation } from 'react-i18next';
import Share from '../../components/Share';
import { useDraft } from '../../components/Drafts';
import { MetadataForm, Metadata, parameters } from '../../components/Metadata';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { api, useSession } from '../../components/session';
import { Result, Saved } from '../../components/Result';

export default function Detail() {
  const { t } = useTranslation();
  const { query } = useRouter();
  const { user } = useSession();
  return user && query.id ? (
    <Private key={String(query.id) + user.id} id={Number(query.id)} />
  ) : (
    <ListingLayout>{t('ui.detailLogin')}</ListingLayout>
  );
}

function Private({ id }: { id: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { start, ready } = useDraft();
  const [editing, edit] = useState(false);
  const [result, set] = useState<Saved>();
  const [error, warn] = useState('');
  useEffect(() => {
    api<Saved>('tastings/' + id + '/')
      .then(set)
      .catch((e) => warn(e.message));
  }, [id]);
  if (!result) return <ListingLayout>{error || t('ui.loading')}</ListingLayout>;
  return (
    <Result
      result={result}
      actions={
        <>
          {!result.tea.archived_at && (
            <Button disabled={!ready} onClick={() => start(result.tea.id)}>
              {t('ui.again')}
            </Button>
          )}
          {!editing && (
            <Button onClick={() => edit(true)}>{t('ui.editDetails')}</Button>
          )}
          {editing && (
            <Correction
              result={result}
              cancel={() => edit(false)}
              done={(updated) => {
                set(updated);
                edit(false);
              }}
            />
          )}
          <Button
            onClick={async () => {
              try {
                await api('tastings/' + id + '/trash/', {});
                await router.push('/');
              } catch (e) {
                warn((e as Error).message);
              }
            }}
          >
            {t('ui.moveTrash')}
          </Button>
          {error && <Alert>{error}</Alert>}
          <Share id={id} />
        </>
      }
    />
  );
}

function Correction({
  result,
  done,
  cancel,
}: {
  cancel: () => void;
  result: Saved;
  done: (r: Saved) => void;
}) {
  const { t } = useTranslation();
  const [value, set] = useState<Metadata>({
    rating: result.rating,
    notes: result.notes,
    brewing: Object.fromEntries(result.groups.map((g) => [g.number || 0, g])),
  });
  const [error, warn] = useState('');
  const [busy, setBusy] = useState(false);
  const keys = result.groups.map((g) => g.number || 0);
  return (
    <form
      style={{ width: '100%' }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
          done(
            await api<Saved>(
              'tastings/' + result.id + '/',
              parameters(value, keys),
              'PATCH',
            ),
          );
        } catch (e) {
          warn((e as Error).message);
          setBusy(false);
        }
      }}
    >
      <fieldset
        disabled={busy}
        style={{ padding: 0, margin: 0, border: 0, minWidth: 0 }}
      >
        <MetadataForm value={value} keys={keys} change={set} />
      </fieldset>
      {error && <Alert>{error}</Alert>}
      <ActionRow>
        <Button variant="primary" type="submit" busy={busy}>
          {t('ui.apply')}
        </Button>
        <Button disabled={busy} onClick={cancel}>
          {t('ui.cancel')}
        </Button>
      </ActionRow>
    </form>
  );
}
