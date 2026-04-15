import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, type AdminRole } from './AuthProvider';

// ─────────────────────────────────────────────────────────────────────────────
// useAdminGuard
//
// Redirects to /sign-in if the user is not signed in as an admin.
// Optionally pass `requiredRole` to also gate on role — if the signed-in
// admin lacks the role, redirects to the dashboard root.
//
// Usage:
//   useAdminGuard();                          // any admin
//   useAdminGuard({ requiredRole: 'owner' }); // owner only
// ─────────────────────────────────────────────────────────────────────────────

const ROLE_RANK: Record<AdminRole, number> = {
  owner:   3,
  content: 2,
  support: 1,
};

interface GuardOptions {
  requiredRole?: AdminRole;
}

export function useAdminGuard(options: GuardOptions = {}): void {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      navigate('/sign-in', { replace: true, state: { from: location.pathname } });
      return;
    }

    if (options.requiredRole) {
      const userRank     = ROLE_RANK[user.role];
      const requiredRank = ROLE_RANK[options.requiredRole];
      if (userRank < requiredRank) {
        navigate('/', { replace: true });
      }
    }
  }, [isLoading, user, navigate, location, options.requiredRole]);
}
