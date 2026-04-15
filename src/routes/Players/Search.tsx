import React from 'react';
import { useAdminGuard } from '../../auth/useAdminGuard';
import { ComingSoon } from '../../components/ComingSoon';

// Phase 2: player search by email or UID + Detail panel with ops.
export function PlayersSearch() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Player Search"
      phase="2"
      bullets={[
        'Search by email or Firebase UID',
        'View profile: level, fleet, economy balances',
        'Advance level, ban/unban, grant currency',
        'All actions require a reason string + confirm modal',
      ]}
    />
  );
}
