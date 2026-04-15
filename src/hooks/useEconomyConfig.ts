import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface EconomyConfigDoc {
  exchangeRates?: Record<string, number>;
  shipCosts?:     Record<string, number>;
  dailyBonuses?:  Record<string, Record<string, number>>;
  weeklyBonus?:   Record<string, number>;
  resourceFormulas?: Record<string, unknown>;
  version:        number;
  updatedAt:      unknown;
  updatedBy:      string | null;
  updatedByEmail: string | null;
}

export function useEconomyConfig() {
  const [data,    setData]    = useState<EconomyConfigDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'config', 'economy'),
      (snap) => {
        if (snap.exists()) {
          setData(snap.data() as EconomyConfigDoc);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => { setError(err.message); setLoading(false); }
    );
    return unsub;
  }, []);

  return { data, loading, error };
}
