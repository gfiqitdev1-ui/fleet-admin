import React from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { ComingSoon } from '../components/ComingSoon';

// Phase 1: setFeatureFlag CF + live toggles for all 10 flags.
export function Flags() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Feature Flags"
      phase="1"
      bullets={[
        'Live toggles for all 10 existing flags',
        'PAYWALL_BYPASS and INTEL_BRIEFING_ENABLED wired',
        'Audit log entry on every change',
        'One-click rollback from configHistory',
      ]}
    />
  );
}
