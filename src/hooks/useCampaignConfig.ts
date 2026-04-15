import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface CampaignConfigDoc {
  maxPlayableLevel:   number;
  shipBattleCapLevel: number;
  paywallLevel:       number;
  version:            number;
  updatedAt:          unknown;
  updatedBy:          string | null;
  updatedByEmail:     string | null;
}

const CAMPAIGN_DEFAULTS: CampaignConfigDoc = {
  maxPlayableLevel:   75,
  shipBattleCapLevel: 75,
  paywallLevel:       5,
  version:            0,
  updatedAt:          null,
  updatedBy:          null,
  updatedByEmail:     null,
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
          setData({ ...CAMPAIGN_DEFAULTS, ...(snap.data() as Partial<CampaignConfigDoc>) });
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
