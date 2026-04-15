import React from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { ComingSoon } from '../components/ComingSoon';

// Phase 1: adminAuditLog reader with filters.
export function Audit() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Audit Log"
      phase="1"
      bullets={[
        'Every admin mutation recorded automatically',
        'Filter by actor, action type, target, date range',
        'Before/after snapshot diff for config changes',
        'Export to CSV',
      ]}
    />
  );
}
