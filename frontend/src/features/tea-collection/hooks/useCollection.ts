import { useEffect, useState } from 'react';

import type { Kind, Tea } from '@/shared/types/tea';

import {
  loadArchive,
  loadCollection,
  writeTea,
} from '@/features/tea-collection/services/teaService';
import type { TeaChange } from '@/features/tea-collection/types/api';

function useArchive(revision: number) {
  const [expanded, setExpanded] = useState(false);
  const [archive, setArchive] = useState<Tea[]>();
  const [restoreError, setRestoreError] = useState(false);
  const [failed, setArchiveFailed] = useState(false);

  useEffect(() => {
    if (!expanded) return;

    let active = true;
    loadArchive(() => active)
      .then((rows) => {
        if (active) {
          setArchive(rows);
          setArchiveFailed(false);
        }
      })
      .catch(() => {
        if (active) setArchiveFailed(true);
      });

    return () => {
      active = false;
    };
  }, [expanded, revision]);

  function open() {
    setRestoreError(false);
    setArchive(undefined);
    setArchiveFailed(false);
    setExpanded(true);
  }

  return {
    controls: {
      expanded,
      rows: archive,
      failed,
      restoreError,
      open,
      close: () => setExpanded(false),
    },
    setRestoreError,
    remove: (id: number) => setArchive((rows) => rows?.filter((row) => row.id !== id)),
  };
}

function useTeaList(revision: number) {
  const [teas, setTeas] = useState<Tea[]>();
  const [types, setTypes] = useState<Kind[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    loadCollection(() => active)
      .then(([rows, kinds]) => {
        if (active) {
          setTeas(rows);
          setTypes(kinds);
        }
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [revision]);

  return { teas, types, error, setError };
}

export function useCollection() {
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<number>();
  const [busy, setBusy] = useState(false);
  const { teas, types, error, setError } = useTeaList(revision);
  const archive = useArchive(revision);
  const refresh = () => setRevision((n) => n + 1);

  async function saveTea(id: number, data: TeaChange) {
    const restoring = 'archive' in data && data.archive === false;
    archive.setRestoreError(false);
    setBusy(true);
    setError(false);
    try {
      await writeTea(id, data);

      if (!('archive' in data)) setEditing(undefined);

      if (restoring) archive.remove(id);

      refresh();
    } catch {
      if (restoring) {
        archive.setRestoreError(true);
      } else {
        setError(true);
      }
    } finally {
      setBusy(false);
    }
  }

  function cancelEdit() {
    setEditing(undefined);
    setError(false);
  }

  return {
    teas,
    types,
    editing,
    busy,
    error,
    saveTea,
    cancelEdit,
    edit: setEditing,
    retry: () => {
      setError(false);
      refresh();
    },
    archive: { ...archive.controls, retry: refresh },
  };
}
