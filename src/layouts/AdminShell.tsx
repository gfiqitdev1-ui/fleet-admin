import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { signOut } from '../firebase';

// ─────────────────────────────────────────────────────────────────────────────
// Nav items — role-scoped rendering handled by RoleGate inside pages themselves.
// The shell always shows all items; individual pages guard with useAdminGuard.
// ─────────────────────────────────────────────────────────────────────────────

interface NavItem {
  to:    string;
  label: string;
  icon:  string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/',          label: 'Dashboard',  icon: '📊' },
  { to: '/flags',     label: 'Flags',      icon: '🚩' },
  { to: '/campaign',  label: 'Campaign',   icon: '🗺️' },
  { to: '/economy',   label: 'Economy',    icon: '💰' },
  { to: '/players',   label: 'Players',    icon: '👥' },
  { to: '/reports',   label: 'Reports',    icon: '📈' },
  { to: '/audit',     label: 'Audit Log',  icon: '🔍' },
  { to: '/roles',     label: 'Roles',      icon: '🔑' },
];

export function AdminShell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/sign-in', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex h-full">
      {/* ── Sidebar ────────────────────────────────────────────────────────── */}
      <aside className="w-56 shrink-0 flex flex-col bg-navy-950 border-r border-navy-800">
        {/* Logo */}
        <div className="px-5 py-4 border-b border-navy-800">
          <p className="text-navy-300 text-xs font-semibold tracking-widest uppercase">
            Fleet &amp; Grid
          </p>
          <p className="text-white font-bold text-lg leading-tight">Admin</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 px-5 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-navy-800 text-white font-medium'
                    : 'text-navy-300 hover:bg-navy-900 hover:text-white',
                ].join(' ')
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="px-5 py-4 border-t border-navy-800 space-y-1">
          {user?.photoURL && (
            <img
              src={user.photoURL}
              alt="avatar"
              className="w-8 h-8 rounded-full mb-2"
            />
          )}
          <p className="text-white text-sm font-medium truncate">
            {user?.displayName ?? user?.email ?? '—'}
          </p>
          <p className="text-navy-400 text-xs capitalize">
            {user?.role ?? '—'}
          </p>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-2 text-xs text-navy-400 hover:text-red-400 transition-colors disabled:opacity-50"
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto bg-gray-950 p-8">
        <Outlet />
      </main>
    </div>
  );
}
