import React, { type ReactNode } from 'react';
import { useAuth, type AdminRole } from './AuthProvider';

// ─────────────────────────────────────────────────────────────────────────────
// RoleGate
//
// Renders children only if the signed-in admin has (at least) the required role.
// Renders `fallback` (default: null) otherwise.
//
// Role hierarchy: owner > content > support
//
// Usage:
//   <RoleGate role="owner">
//     <DangerousButton />
//   </RoleGate>
//
//   <RoleGate role="support" fallback={<p>No access.</p>}>
//     <PlayerOpsPanel />
//   </RoleGate>
// ─────────────────────────────────────────────────────────────────────────────

const ROLE_RANK: Record<AdminRole, number> = {
  owner:   3,
  content: 2,
  support: 1,
};

interface Props {
  /** Minimum role required to see the children */
  role:      AdminRole;
  children:  ReactNode;
  fallback?: ReactNode;
}

export function RoleGate({ role, children, fallback = null }: Props) {
  const { user } = useAuth();

  if (!user) return <>{fallback}</>;

  const userRank     = ROLE_RANK[user.role];
  const requiredRank = ROLE_RANK[role];

  return userRank >= requiredRank ? <>{children}</> : <>{fallback}</>;
}
