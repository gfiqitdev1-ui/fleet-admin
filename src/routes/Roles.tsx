import { useState } from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { RoleGate } from '../auth/RoleGate';
import { ConfirmModal } from '../components/ConfirmModal';
import { setAdminRole } from '../api/roles';
import type { AdminRole } from '../auth/AuthProvider';

type RoleOp = { targetUid: string; role: AdminRole | null };

export function Roles() {
  useAdminGuard({ requiredRole: 'owner' });

  const [uid,      setUid]      = useState('');
  const [role,     setRole]     = useState<AdminRole | 'revoke'>('support');
  const [pending,  setPending]  = useState<RoleOp | null>(null);
  const [result,   setResult]   = useState<{ email: string | null } | null>(null);
  const [opError,  setOpError]  = useState<string | null>(null);

  function handleGrant() {
    if (!uid.trim()) return;
    setPending({ targetUid: uid.trim(), role: role === 'revoke' ? null : role });
  }

  async function handleConfirm(reason: string) {
    if (!pending) return;
    setOpError(null);
    try {
      const res = await setAdminRole(pending.targetUid, pending.role, reason);
      setResult({ email: (res.data as { targetEmail?: string }).targetEmail ?? null });
      setPending(null);
      setUid('');
    } catch (err: unknown) {
      setOpError(err instanceof Error ? err.message : 'Failed');
      setPending(null);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Role Management</h1>
        <p className="text-gray-500 text-sm mt-1">Owner-only. Grant or revoke admin claims.</p>
      </div>

      <ConfirmModal
        open={!!pending}
        title={pending?.role ? `Grant "${pending.role}" role` : 'Revoke admin access'}
        description={pending?.role === null ? 'This user will lose all admin access immediately.' : undefined}
        danger={pending?.role === null}
        confirmLabel={pending?.role ? 'Grant' : 'Revoke'}
        onConfirm={handleConfirm}
        onClose={() => setPending(null)}
      />

      <RoleGate role="owner" fallback={<p className="text-red-400 text-sm">Owner access required.</p>}>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-white font-semibold">Grant / Revoke Role</h2>

          {result && (
            <div className="bg-green-950 border border-green-800 rounded-lg px-4 py-2 text-green-300 text-sm">
              Role updated for {result.email ?? 'user'}. They must sign out and back in.
            </div>
          )}
          {opError && (
            <div className="bg-red-950 border border-red-800 rounded-lg px-4 py-2 text-red-300 text-sm">
              {opError}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">Firebase UID</label>
              <input
                value={uid}
                onChange={e => setUid(e.target.value)}
                placeholder="abc123…"
                className="w-full bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">Role</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value as AdminRole | 'revoke')}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm outline-none"
              >
                <option value="owner">owner</option>
                <option value="content">content</option>
                <option value="support">support</option>
                <option value="revoke">revoke (remove admin access)</option>
              </select>
            </div>

            <button
              onClick={handleGrant}
              disabled={!uid.trim()}
              className="px-5 py-2 bg-navy-600 hover:bg-navy-500 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              {role === 'revoke' ? 'Revoke Access' : `Grant ${role}`}
            </button>
          </div>
        </div>

        {/* Role matrix reference */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">Role Permissions</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-wider">
                <th className="text-left pb-2">Operation</th>
                <th className="text-center pb-2 w-20">owner</th>
                <th className="text-center pb-2 w-20">content</th>
                <th className="text-center pb-2 w-20">support</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {[
                ['Toggle feature flags',      true,  true,  false],
                ['Edit campaign config',       true,  true,  false],
                ['Edit economy config',        true,  true,  false],
                ['Rollback config',            true,  true,  false],
                ['Advance player level',       true,  false, true ],
                ['Ban / unban player',         true,  false, true ],
                ['Grant currency',             true,  false, true ],
                ['Send comeback bonus',        true,  true,  true ],
                ['View reports',               true,  true,  true ],
                ['View audit log',             true,  true,  true ],
                ['Manage admin roles',         true,  false, false],
              ].map(([op, owner, content, support]) => (
                <tr key={op as string} className="text-gray-300">
                  <td className="py-2 text-sm">{op as string}</td>
                  <td className="text-center">{owner ? '✓' : <span className="text-gray-700">—</span>}</td>
                  <td className="text-center">{content ? '✓' : <span className="text-gray-700">—</span>}</td>
                  <td className="text-center">{support ? '✓' : <span className="text-gray-700">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RoleGate>
    </div>
  );
}
