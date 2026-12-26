import { useEffect, useState } from 'react';

import type { Grant } from '@/features/sharing/types/api';
import type { manageGrant, Method } from '@/features/sharing/services/grants';

export type ManageGrant = ReturnType<typeof manageGrant>;

// The route keys the drawer by owner and tasting. Rerenders must not
// overwrite an unsaved consent choice with a second read.
function useOpeningGrant(
  manage: ManageGrant | undefined,
  receive: (grant: Grant) => void,
  failed: () => void,
) {
  const [opening] = useState({ manage, receive, failed });

  useEffect(() => {
    let live = true;

    if (opening.manage) {
      opening
        .manage('GET')
        .then((value) => {
          if (live) opening.receive(value);
        })
        .catch(() => {
          if (live) opening.failed();
        });
    }

    return () => {
      live = false;
    };
  }, [opening]);
}

type GrantOptions = {
  manage?: ManageGrant;
  copy: (url: string) => Promise<void>;
  busy: boolean;
  setBusy: (value: boolean) => void;
};

function requestChange(
  manage: ManageGrant,
  grant: Grant | undefined,
  method: Method,
  notes?: boolean,
) {
  if (method === 'GET') return manage('GET');

  if (method === 'POST') return manage('POST', grant?.revision);

  if (!grant) throw Error('Missing grant');

  if (method === 'DELETE') return manage('DELETE', grant.revision);

  if (notes === undefined) throw Error('Missing consent');

  return manage('PATCH', grant.revision, notes);
}

export function useGrant({ manage, copy, busy, setBusy }: GrantOptions) {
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

  useOpeningGrant(manage, receive, () => failLink(true));

  async function change(method: Method, notes?: boolean) {
    if (!manage || busy) return;

    setBusy(true);
    failLink(false);
    tell('');
    try {
      let result = await requestChange(manage, grant, method, notes);

      // A new grant starts private to notes even if the second write fails.
      if (method === 'POST' && include) result = await manage('PATCH', result.revision, true);

      receive(result);
    } catch {
      setGrant(undefined);
      failLink(true);
    } finally {
      setBusy(false);
    }
  }

  function changeNotes(checked: boolean) {
    if (!url) return setInclude(checked);

    void change('PATCH', checked);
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
