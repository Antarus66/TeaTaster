import { useEffect, useRef, useState } from 'react';
import { downloadAccount } from '@/features/account/services/downloadAccount';
import type { AccountAccess } from '@/features/account/types/access';

type Progress =
  | 'idle'
  | 'confirm'
  | 'downloading'
  | 'done'
  | 'busy'
  | 'exportFailed'
  | 'deleteFailed'
  | 'verifying';

export function useAccountActions(access: AccountAccess, erased?: () => void) {
  const [progress, set] = useState<Progress>('idle');
  const active = useRef(true);
  const pending = useRef(false);
  const busy = progress === 'busy' || progress === 'downloading' || progress === 'verifying';
  const cancel = () => set('idle');
  const confirm = () => set('confirm');
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  async function verify(purpose: 'export' | 'delete') {
    const start = purpose === 'export' ? access.verifyExport : access.verifyDelete;

    if (pending.current || !start) return;

    pending.current = true;
    set('verifying');
    try {
      await start();
    } catch {
      pending.current = false;

      if (active.current) set(purpose === 'export' ? 'exportFailed' : 'deleteFailed');
    }
  }

  const verifyExport = () => verify('export');
  const verifyDelete = () => verify('delete');

  async function exportData() {
    if (pending.current || !access.exportData) return;

    pending.current = true;
    set('downloading');
    try {
      const file = await access.exportData();

      if (!active.current) return;

      downloadAccount(file);
      set('done');
    } catch {
      if (active.current) set('exportFailed');
    } finally {
      pending.current = false;
    }
  }

  async function erase() {
    if (progress !== 'confirm' || pending.current || !access.erase || access.staff) return;

    pending.current = true;
    set('busy');
    try {
      await access.erase();

      // The session must still be invalidated if the page closed during DELETE.
      erased?.();
    } catch {
      if (active.current) set('deleteFailed');
    } finally {
      pending.current = false;
    }
  }

  return { busy, progress, confirm, cancel, verifyExport, verifyDelete, exportData, erase };
}
