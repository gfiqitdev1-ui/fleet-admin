import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

export interface DailyMetrics {
  date:                  string;
  dau:                   number;
  wau:                   number;
  mau:                   number;
  newUsers:              number;
  returningUsers:        number;
  avgSessionMs:          number;
  totalSessions:         number;
  avgSessionsPerDAU:     number;
}

export function useMetrics(days = 30) {
  const [data,    setData]    = useState<DailyMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        // Firestore sub-collection path: metrics/daily/{YYYY-MM-DD}
        const col  = collection(db, 'metrics/daily' as unknown as string);
        const snap = await getDocs(query(col, orderBy('date', 'desc'), limit(days)));
        if (cancelled) return;
        const rows = snap.docs.map(d => d.data() as DailyMetrics).reverse();
        setData(rows);
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load metrics');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [days]);

  return { data, loading, error };
}
