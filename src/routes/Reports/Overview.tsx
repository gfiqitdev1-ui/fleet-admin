import React from 'react';
import { useAdminGuard } from '../../auth/useAdminGuard';
import { ComingSoon } from '../../components/ComingSoon';

// Phase 4: DAU/WAU/MAU trend charts.
export function ReportsOverview() {
  useAdminGuard();
  return (
    <ComingSoon
      title="Reports — Overview"
      phase="4"
      bullets={[
        'DAU / WAU / MAU trend chart (7d, 30d, custom range)',
        'New vs returning user breakdown',
        'Powered by aggregateDailyMetrics scheduled CF',
      ]}
    />
  );
}
