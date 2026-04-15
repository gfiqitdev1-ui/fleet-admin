import React from 'react';
import { useAdminGuard } from '../../auth/useAdminGuard';
import { ComingSoon } from '../../components/ComingSoon';

// Phase 5: inactive cohort list + comeback bonus push.
export function PlayersInactive() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Inactive Players"
      phase="5"
      bullets={[
        'List players inactive for N+ days (configurable)',
        'Multi-select for bulk comeback-bonus push',
        'Bonus bundle: choose currency amounts + FCM message',
        'Delivery tracked per-player in audit log',
      ]}
    />
  );
}
