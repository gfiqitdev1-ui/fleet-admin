import { useState, useCallback } from 'react';
import { callFn } from '../firebase';

export interface AuditEntry {
  id:             string;
  actorUid:       string;
  actorEmail:     string | null;
  actorRole:      string;
  action:         string;
  target:         string | null;
  before:         unknown;
  after:          unknown;
  reason:         string;
  ts:             { seconds: number; nanoseconds: number } | null;
  ip:             string | null;
  userAgent:      string | null;
}

interface FetchOptions {
  limit?:     number;
  actorUid?:  string;
  action?:    string;
}

export function useAuditLog() {
  const [entries,  setEntries]  = useState<AuditEntry[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [hasMore,  setHasMore]  = useState(false);
  const [lastId,   setLastId]   = useState<string | undefined>(undefined);

  const fetch = useCallback(async (opts: FetchOptions = {}, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const exportFn = callFn<FetchOptions & { startAfter?: string }, { entries: AuditEntry[]; hasMore: boolean }>('exportAuditLog');
      const result   = await exportFn({ limit: 50, ...opts, startAfter: append ? lastId : undefined });
      const newEntries = result.data.entries;

      setEntries(prev => append ? [...prev, ...newEntries] : newEntries);
      setHasMore(result.data.hasMore);
      setLastId(newEntries[newEntries.length - 1]?.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load audit log');
    } finally {
      setLoading(false);
    }
  }, [lastId]);

  const loadMore = useCallback((opts: FetchOptions = {}) => fetch(opts, true), [fetch]);

  return { entries, loading, error, hasMore, fetch, loadMore };
}
