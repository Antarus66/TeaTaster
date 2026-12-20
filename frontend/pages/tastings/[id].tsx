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
    <main>{t('ui.detailLogin')}</main>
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
  if (!result) return <main>{error || t('ui.loading')}</main>;
  return (
    <main>
      {!result.tea.archived_at && (
        <button disabled={!ready} onClick={() => start(result.tea.id)}>
          {t('ui.again')}
        </button>
      )}
      <button onClick={() => edit(!editing)}>{t('ui.editDetails')}</button>
      {editing && (
        <Correction
          result={result}
          done={(updated) => {
            set(updated);
            edit(false);
          }}
        />
      )}
      <button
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
      </button>
      {error && <p role="alert">{error}</p>}
      <Share id={id} /> <Result result={result} />
    </main>
  );
}

function Correction({ result, done }: { result: Saved; done: (r: Saved) => void }) {
  const { t } = useTranslation();
  const [value, set] = useState<Metadata>({
    rating: result.rating,
    notes: result.notes,
    brewing: Object.fromEntries(result.groups.map((g) => [g.number || 0, g])),
  });
  const [error, warn] = useState('');
  const keys = result.groups.map((g) => g.number || 0);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          done(await api<Saved>('tastings/' + result.id + '/', parameters(value, keys), 'PATCH'));
        } catch (e) {
          warn((e as Error).message);
        }
      }}
    >
      <MetadataForm value={value} keys={keys} change={set} />
      {error && <p role="alert">{error}</p>}
      <button>{t('ui.apply')}</button>
    </form>
  );
}
