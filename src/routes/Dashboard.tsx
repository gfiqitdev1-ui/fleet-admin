import React from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { useAuth } from '../auth/AuthProvider';

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard — landing page after sign-in.
// Phase 0: identity + active-config summary placeholders.
// Phase 4: wire DAU/WAU/MAU metrics cards.
// ─────────────────────────────────────────────────────────────────────────────

export function Dashboard() {
  useAdminGuard();
  const { user } = useAuth();

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Signed in as{' '}
          <span className="text-gray-300">{user?.email ?? '—'}</span>
          {' · '}
          <span className="capitalize text-navy-400">{user?.role ?? '—'}</span>
        </p>
      </div>

      {/* Quick-status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatusCard label="Feature Flags"   value="Phase 1" note="Config UI coming" />
        <StatusCard label="Campaign Config" value="Phase 1" note="Config UI coming" />
        <StatusCard label="Economy Config"  value="Phase 3" note="Config UI coming" />
      </div>

      {/* Metrics placeholder */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-1">Live Metrics</h2>
        <p className="text-gray-500 text-sm">
          DAU / WAU / MAU charts available in Phase 4 (reporting).
        </p>
      </div>

      {/* Phase roadmap */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">Module Phases</h2>
        <div className="space-y-3">
          {[
            { phase: '0', label: 'Foundations',            status: 'done'    },
            { phase: '1', label: 'Flags + Campaign config', status: 'next'    },
            { phase: '2', label: 'Player ops',             status: 'pending' },
            { phase: '3', label: 'Economy tuning',         status: 'pending' },
            { phase: '4', label: 'Reporting',              status: 'pending' },
            { phase: '5', label: 'Re-engagement push',     status: 'pending' },
          ].map((p) => (
            <div key={p.phase} className="flex items-center gap-3">
              <span
                className={[
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                  p.status === 'done'    ? 'bg-green-700  text-green-100' :
                  p.status === 'next'    ? 'bg-navy-600   text-navy-100'  :
                                           'bg-gray-800   text-gray-500',
                ].join(' ')}
              >
                {p.phase}
              </span>
              <span
                className={
                  p.status === 'done' ? 'text-green-400 text-sm' :
                  p.status === 'next' ? 'text-white text-sm font-medium' :
                                        'text-gray-600 text-sm'
                }
              >
                {p.label}
              </span>
              {p.status === 'done' && (
                <span className="ml-auto text-xs text-green-600">complete</span>
              )}
              {p.status === 'next' && (
                <span className="ml-auto text-xs text-navy-400">up next</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note:  string;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-white text-lg font-semibold">{value}</p>
      <p className="text-gray-600 text-xs mt-1">{note}</p>
    </div>
  );
}
