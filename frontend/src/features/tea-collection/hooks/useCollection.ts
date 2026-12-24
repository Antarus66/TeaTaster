import { useState, useEffect } from 'react';
import type { Tea, Kind } from '@/domain/tea';
import { loadCollection, loadArchive, writeTea, type TeaChange } from '../services/teaService';
export function useCollection() {
  const [teas, setTeas] = useState<Tea[]>(),
    [types, setTypes] = useState<Kind[]>([]),
    [editing, setEditing] = useState<number>(),
    [error, setError] = useState(false),
    [busy, setBusy] = useState(false),
    [revision, setRevision] = useState(0),
    [expanded, setExpanded] = useState(false),
    [archive, setArchive] = useState<Tea[]>(),
    [restoreError, setRestoreError] = useState(false),
    [failed, setArchiveFailed] = useState(false);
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
  async function saveTea(id: number, data: TeaChange) {
    const restoring = 'archive' in data && data.archive === false;
    setRestoreError(false);
    setBusy(true);
    setError(false);
    try {
      await writeTea(id, data);
      if (!('archive' in data)) setEditing(undefined);
      if (restoring) setArchive((rows) => rows?.filter((row) => row.id !== id));
      setRevision((n) => n + 1);
    } catch {
      if (restoring) setRestoreError(true);
      else setError(true);
    } finally {
      setBusy(false);
    }
  }
  return {
    teas,
    types,
    editing,
    setEditing,
    error,
    setError,
    busy,
    setRevision,
    expanded,
    setExpanded,
    archive,
    setArchive,
    restoreError,
    setRestoreError,
    failed,
    setArchiveFailed,
    saveTea,
  };
}
