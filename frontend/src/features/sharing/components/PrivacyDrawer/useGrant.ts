import { useEffect, useRef, useState } from 'react';

import type { Grant, GrantAction, GrantManager } from '@/features/sharing/types/api';

// The route keys the drawer by owner and tasting. Rerenders must not
// overwrite an unsaved consent choice with a second read.
function useOpeningGrant(
  manage: GrantManager | undefined,
  receive: (grant: Grant) => void,
  failed: () => void,
) {
  const [opening] = useState({ manage, receive, failed });
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let live = true;

    if (opening.manage) {
      opening
        .manage('read')
        .then((value) => {
          if (live) opening.receive(value);
        })
        .catch(() => {
          if (live) opening.failed();
        });
    }

    return () => {
      mounted.current = false;
      live = false;
    };
  }, [opening]);

  return { manage: opening.manage, isMounted: () => mounted.current };
}

type GrantOptions = {
  manage?: GrantManager;
  copy: (url: string) => Promise<void>;
  busy: boolean;
  setBusy: (value: boolean) => void;
};

function requestChange(
  manage: GrantManager,
  grant: Grant | undefined,
  action: GrantAction,
  notes?: boolean,
) {
  if (action === 'read') return manage('read');

  if (!grant) throw Error('Missing grant');

  if (action === 'issue') return manage('issue', grant.etag);

  if (action === 'revoke') return manage('revoke', grant.etag);

  if (notes === undefined) throw Error('Missing consent');

  return manage('consent', grant.etag, notes);
}

export function useGrant({ manage: initialManager, copy, busy, setBusy }: GrantOptions) {
  const [grant, setGrant] = useState<Grant>();
  const [include, setInclude] = useState(false);
  const [message, tell] = useState('');
  const [linkError, failLink] = useState(false);
  const url = grant?.path ? location.origin + grant.path : '';

  function receive(value: Grant) {
    setGrant(value);
    setInclude(value.include_notes);
    tell('');
  }

  const { manage, isMounted } = useOpeningGrant(initialManager, receive, () => failLink(true));

  async function change(action: GrantAction, notes?: boolean) {
    if (!manage || busy) return;

    setBusy(true);
    failLink(false);
    tell('');
    try {
      let result = await requestChange(manage, grant, action, notes);

      if (!isMounted()) return;

      // A new grant starts private to notes even if the second write fails.
      if (action === 'issue' && include) result = await manage('consent', result.etag, true);

      if (isMounted()) receive(result);
    } catch {
      if (isMounted()) {
        setGrant(undefined);
        failLink(true);
      }
    } finally {
      if (isMounted()) setBusy(false);
    }
  }

  function changeNotes(checked: boolean) {
    if (!url) return setInclude(checked);

    void change('consent', checked);
  }

  async function copyLink() {
    try {
      await copy(url);
      tell('ui.copied');
    } catch {
      tell('ui.manualCopy');
    }
  }

  return { grant, url, include, change, changeNotes, copyLink, message, linkError };
}
