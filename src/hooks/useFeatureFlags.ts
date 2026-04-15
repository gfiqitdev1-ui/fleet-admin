import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface FeatureFlagDoc {
  flags:   Record<string, boolean>;
  version: number;
  updatedAt:      unknown;
  updatedBy:      string | null;
  updatedByEmail: string | null;
}

const FLAG_DEFAULTS: Record<string, boolean> = {
  PAYWALL_BYPASS:            true,
  PREMIUM_STORE_ENABLED:     false,
  EXPEDITE_CARDS_ENABLED:    false,
  PREMIUM_MODS_ENABLED:      false,
  COSMETICS_STORE_ENABLED:   false,
  ADVANCED_CAMPAIGN_ENABLED: false,
  EXCHANGE_PREMIUM_TIER:     false,
  SEASON_PASS_ENABLED:       false,
  DYNAMIC_EXCHANGE_RATES:    false,
  INTEL_BRIEFING_ENABLED:    false,
  RECEDING_TIDE_ENABLED:     false,
};

export const FLAG_DESCRIPTIONS: Record<string, string> = {
  PAYWALL_BYPASS:            'Skip paywall for all users — used for TestFlight/Play Internal. Disable before public release.',
  PREMIUM_STORE_ENABLED:     'Show premium store tab in the main menu.',
  EXPEDITE_CARDS_ENABLED:    'Enable expedite card purchases and usage.',
  PREMIUM_MODS_ENABLED:      'Unlock premium game modifiers for purchase.',
  COSMETICS_STORE_ENABLED:   'Enable cosmetics store (skins, audio profiles).',
  ADVANCED_CAMPAIGN_ENABLED: 'Unlock advanced campaign levels and modifiers.',
  EXCHANGE_PREMIUM_TIER:     'Enable premium-tier exchange rates.',
  SEASON_PASS_ENABLED:       'Enable season pass subscription.',
  DYNAMIC_EXCHANGE_RATES:    'Allow exchange rates to vary by supply/demand.',
  INTEL_BRIEFING_ENABLED:    'Show Intel Briefing quiz before crew training / level entry.',
  RECEDING_TIDE_ENABLED:     'Enable Receding Tide shrinking-grid mechanic on L25/L40/L45/L50.',
};

export function useFeatureFlags() {
  const [data,    setData]    = useState<FeatureFlagDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'config', 'featureFlags'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() as Partial<FeatureFlagDoc>;
          setData({
            flags:          { ...FLAG_DEFAULTS, ...(d.flags ?? {}) },
            version:        d.version ?? 0,
            updatedAt:      d.updatedAt ?? null,
            updatedBy:      d.updatedBy ?? null,
            updatedByEmail: d.updatedByEmail ?? null,
          });
        } else {
          setData({ flags: { ...FLAG_DEFAULTS }, version: 0, updatedAt: null, updatedBy: null, updatedByEmail: null });
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, []);

  return { data, loading, error };
}
