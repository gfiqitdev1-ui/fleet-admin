import React from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { ComingSoon } from '../components/ComingSoon';

// Phase 1: setCampaignConfig CF + structured form.
export function Campaign() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Campaign Config"
      phase="1"
      bullets={[
        'maxPlayableLevel — hide levels above this',
        'shipBattleCapLevel — disable ship-battle past this level',
        'paywallLevel — move the premium gate',
        'Version history + rollback',
      ]}
    />
  );
}
