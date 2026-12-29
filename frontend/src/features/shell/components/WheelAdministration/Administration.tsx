import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Link } from '@/design-system';
import {
  NamedWheels,
  useWheelLabels,
  type Command,
  type Result,
} from '@/design-system/organisms/NamedWheels/NamedWheels';
import {
  WheelAvailability,
  type WheelAction,
  type WheelOrder,
} from '@/design-system/organisms/WheelAvailability/WheelAvailability';
import { SessionContext, useSession, useSessionState, useSessionExit } from '@/features/account';
import { draftCleanup } from '@/features/tasting';
import { Navigation } from '@/features/shell/components/Navigation';
import { saveOrder } from '@/features/shell/components/WheelAdministration/reorder';
import {
  assignment,
  change,
  request,
  type Snapshot,
} from '@/features/shell/components/WheelAdministration/document';

type Props = { initial: Snapshot; form: HTMLFormElement; back?: string };
function Workspace({ initial, form, back, expired }: Props & { expired: () => void }) {
  const { refresh: checkSession } = useSession();
  const [data, confirm] = useState(initial);
  const [failed, fail] = useState(false);
  const [conflict, stale] = useState(false);
  const [generation, advance] = useState(0);
  const lifetime = useRef(new AbortController());
  const locked = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    return () => controller.abort();
  }, []);
  async function update(body?: FormData) {
    const next = await request(lifetime.current.signal, expired, body);
    confirm(next);
    fail(!!next.error);
    return next;
  }
  async function save(command: Command): Promise<Result> {
    if (locked.current) return { error: 'invalid' };

    locked.current = true;
    const body = assignment(form, command);
    try {
      const next = await request(lifetime.current.signal, expired, body);

      if (next.error) {
        confirm(next);
        return { error: next.error };
      }

      if (!next.selected || (command.id && command.id !== next.selected)) {
        throw Error('Missing confirmation');
      }

      confirm(next);
      advance((g) => g + 1);
      return { selected: next.selected };
    } catch {
      await update().catch(() => fail(true));
      return { error: 'unknown' };
    } finally {
      locked.current = false;
    }
  }
  async function availability(body?: FormData, conflict = false) {
    if (locked.current) return;

    locked.current = true;
    try {
      await update(body);
      stale(conflict);
      advance((g) => g + 1);
    } catch {
      fail(true);
    } finally {
      locked.current = false;
    }
  }
  function toggle(id: string, action: WheelAction) {
    void availability(change(form, id, action));
  }
  async function reorder(move: WheelOrder) {
    if (locked.current) return 'rejected' as const;

    locked.current = true;
    try {
      const { signal } = lifetime.current;
      const outcome = await saveOrder(form, move, signal);

      // The order endpoint rejects redirects, including a redirect to login.
      if (!signal.aborted && (outcome === 'unknown' || outcome === 'rejected')) checkSession();

      return outcome;
    } finally {
      locked.current = false;
    }
  }
  function refresh(stale: boolean) {
    void availability(undefined, stale);
  }
  return (
    <>
      <NamedWheels {...data} staffList={back} save={save} />
      <WheelAvailability
        key={generation}
        embedded
        rows={data.rows}
        onChange={toggle}
        onReorder={reorder}
        onRefresh={refresh}
        conflict={conflict}
        error={failed}
        back={back}
      />
    </>
  );
}
const home = () => location.replace('/');
const noop = () => {};
export function Administration(props: Props) {
  const state = useSessionState(noop);
  const { t } = useTranslation();
  const l = useWheelLabels();
  const { notice, logout } = useSessionExit(state, draftCleanup, home);
  const { session, failed, refresh, checking } = state;
  const user = session?.user;
  const [owner, remember] = useState<string>();
  const [expired, expire] = useState(false);

  if (!expired) {
    if (user?.role === 'admin' && !owner) {
      remember(user.id);
    } else if ((user?.role !== 'admin' && (session || owner)) || (owner && owner !== user?.id)) {
      expire(true);
    }
  }

  function lost() {
    expire(true);
    state.invalidate();
  }
  const ready = !expired && user?.role === 'admin' && (!owner || owner === user.id);
  return (
    <SessionContext.Provider value={{ user, failed, checking, refresh, login: home, logout }}>
      <Navigation pathname={location.pathname} />
      {notice && <Alert>{t(notice)}</Alert>}
      {ready ? (
        <Workspace {...props} expired={lost} />
      ) : (
        <main>
          <Link href="/">← {l.back}</Link>
          <p role="status">{failed || expired || session ? l.unavailable : l.loading}</p>
        </main>
      )}
    </SessionContext.Provider>
  );
}
