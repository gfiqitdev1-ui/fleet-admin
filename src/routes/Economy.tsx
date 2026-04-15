import React from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { ComingSoon } from '../components/ComingSoon';

// Phase 3: setEconomyConfig CF + structured sub-forms per section.
export function Economy() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Economy Config"
      phase="3"
      bullets={[
        'Ship construction costs',
        'Exchange rates (ST↔RP, NXP↔IC, etc.)',
        'Daily & weekly login bonuses',
        'Resource reward formulas',
        'Before/after diff viewer + rollback',
      ]}
    />
  );
}
