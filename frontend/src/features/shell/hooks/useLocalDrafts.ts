import { useSession } from '@/features/account';
import type { LocalDraftProps } from '@/features/sharing';
import { preference, useDraft } from '@/features/tasting';

export function useLocalDrafts(): LocalDraftProps {
  const { user, checking, failed, refresh } = useSession();
  const { draft, ready, clear, retryStorage, choosing } = useDraft();
  const owner = user === undefined ? '' : (user?.id ?? 'guest');
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  const sessionError = failed && !(owner && offline);
  const waiting = !owner || checking || choosing || (draft && draft.owner !== owner);

  function status(): LocalDraftProps['draft'] {
    if (sessionError) return 'unavailable';

    if (waiting) return 'loading';

    if (retryStorage) return 'unavailable';

    if (!ready) return 'loading';

    if (!draft) return 'empty';

    return draft.pending ? 'pending' : 'available';
  }

  const state = status();
  const member = user && state !== 'loading' && state !== 'unavailable' ? user.id : undefined;
  const savePreference = member ? (value?: boolean) => preference(member, value) : undefined;

  const clearDraft = async () => {
    if (state !== 'available' || !draft || !clear) throw Error('Draft unavailable');

    await clear(draft);
  };

  return {
    owner,
    draft: state,
    revision: state === 'available' && draft ? draft.id + '/' + draft.revision : undefined,
    onExit: savePreference,
    clear: clearDraft,
    retry: sessionError ? refresh : (retryStorage ?? refresh),
  };
}
