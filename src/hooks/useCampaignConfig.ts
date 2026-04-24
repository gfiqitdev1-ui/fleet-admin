import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface ParTurnsConfig {
  easy:   [number, number, number, number, number];
  medium: [number, number, number, number, number];
  hard:   [number, number, number, number, number];
}

export interface CampaignConfigDoc {
  maxPlayableLevel:   number;
  shipBattleCapLevel: number;
  paywallLevel:       number;
  version:            number;
  updatedAt:          unknown;
  updatedBy:          string | null;
  updatedByEmail:     string | null;
  /** Par turns per difficulty, indexed by 10-level tier (index 0 = L1-10 … 4 = L41-50). */
  parTurns:           ParTurnsConfig;
}

export const PAR_TURNS_DEFAULTS: ParTurnsConfig = {
  easy:   [8,  10, 12, 14, 16],
  medium: [9,  11, 13, 15, 18],
  hard:   [10, 13, 16, 20, 25],
};

const CAMPAIGN_DEFAULTS: CampaignConfigDoc = {
  maxPlayableLevel:   75,
  shipBattleCapLevel: 75,
  paywallLevel:       5,
  version:            0,
  updatedAt:          null,
  updatedBy:          null,
  updatedByEmail:     null,
  parTurns:           PAR_TURNS_DEFAULTS,
};

export function useCampaignConfig() {
  const [data,    setData]    = useState<CampaignConfigDoc>(CAMPAIGN_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'config', 'campaign'),
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data() as Partial<CampaignConfigDoc>;
          setData({
            ...CAMPAIGN_DEFAULTS,
            ...raw,
            // Merge parTurns deeply so missing tiers fall back to defaults
            parTurns: {
              easy:   raw.parTurns?.easy   ?? PAR_TURNS_DEFAULTS.easy,
              medium: raw.parTurns?.medium ?? PAR_TURNS_DEFAULTS.medium,
              hard:   raw.parTurns?.hard   ?? PAR_TURNS_DEFAULTS.hard,
            },
          });
        } else {
          setData(CAMPAIGN_DEFAULTS);
        }
        setLoading(false);
      },
      (err) => { setError(err.message); setLoading(false); }
    );
    return unsub;
  }, []);

  return { data, loading, error };
}
