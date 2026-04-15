import React from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { ComingSoon } from '../components/ComingSoon';

// Phase 2: setAdminRole CF + role management UI (owner only).
export function Roles() {
  useAdminGuard({ requiredRole: 'owner' });
  return (
    <ComingSoon
      title="Role Management"
      phase="2"
      bullets={[
        'Grant admin claim to a user by UID or email',
        'Assign role: owner / support / content',
        'Revoke admin access',
        'Visible to owner role only',
      ]}
    />
  );
}
