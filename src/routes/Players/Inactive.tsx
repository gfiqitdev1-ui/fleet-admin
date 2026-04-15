import { useState, useCallback } from 'react';
import { useAdminGuard } from '../../auth/useAdminGuard';
import { RoleGate } from '../../auth/RoleGate';
import { ConfirmModal } from '../../components/ConfirmModal';
import { listInactivePlayers, sendComebackBonus } from '../../api/players';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface InactivePlayer {
  uid:          string;
  displayName:  string | null;
  email:        string | null;
  lastActiveAt: string | null;
  fcmToken:     string | null;
}

const BONUS_CURRENCIES = [
  { key: 'steelTonnage',        label: 'Steel Tonnage',        cap: 10000 },
  { key: 'navalExperience',     label: 'Naval XP',             cap: 10000 },
  { key: 'commendationMedals',  label: 'Commendation Medals',  cap: 500   },
  { key: 'requisitionPoints',   label: 'Requisition Points',   cap: 1000  },
  { key: 'intelligenceCredits', label: 'Intel Credits',        cap: 100   },
  { key: 'instantCompletes',    label: 'Instant Completes',    cap: 10    },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

export function PlayersInactive() {
  useAdminGuard({ requiredRole: 'support' });

  // Fetch state
  const [threshold,  setThreshold]  = useState(30);
  const [fetchLimit, setFetchLimit] = useState(100);
  const [players,    setPlayers]    = useState<InactivePlayer[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading,    setLoading]    = useState(false);
  const [fetchErr,   setFetchErr]   = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  // Selection
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Bonus configuration
  const [bonus,   setBonus]   = useState<Record<string, number>>(
    Object.fromEntries(BONUS_CURRENCIES.map(c => [c.key, 0]))
  );
  const [message, setMessage] = useState('We miss you! Come back and claim your bonus.');

  // Send state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sendResult,  setSendResult]  = useState<{ sent: number } | null>(null);
  const [sendErr,     setSendErr]     = useState<string | null>(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const handleFetch = useCallback(async () => {
    setLoading(true);
    setFetchErr(null);
    setPlayers([]);
    setSelected(new Set());
    setHasFetched(false);
    try {
      const res = await listInactivePlayers(threshold, fetchLimit);
      const d = res.data as { players: InactivePlayer[]; count: number };
      setPlayers(d.players);
      setTotalCount(d.count);
      setHasFetched(true);
    } catch (err: unknown) {
      setFetchErr(err instanceof Error ? err.message : 'Fetch failed');
    } finally {
      setLoading(false);
    }
  }, [threshold, fetchLimit]);

  // ── Selection ──────────────────────────────────────────────────────────────

  function toggleAll() {
    if (selected.size === players.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(players.map(p => p.uid)));
    }
  }

  function toggle(uid: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid); else next.add(uid);
      return next;
    });
  }

  // ── Send ───────────────────────────────────────────────────────────────────

  async function handleConfirm(reason: string) {
    setSendErr(null);
    const nonZeroBonus = Object.fromEntries(
      Object.entries(bonus).filter(([, v]) => v > 0)
    );
    try {
      await sendComebackBonus([...selected], nonZeroBonus, message, reason);
      setSendResult({ sent: selected.size });
      setSelected(new Set());
      setConfirmOpen(false);
    } catch (err: unknown) {
      setSendErr(err instanceof Error ? err.message : 'Send failed');
      setConfirmOpen(false);
    }
  }

  const hasNonZeroBonus = Object.values(bonus).some(v => v > 0);
  const canSend         = selected.size > 0 && hasNonZeroBonus && message.trim().length >= 10;

  // ── FCM eligibility ────────────────────────────────────────────────────────

  const eligibleCount = players.filter(p => selected.has(p.uid) && p.fcmToken).length;
  const noTokenCount  = selected.size - eligibleCount;

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl font-bold">Inactive Players</h1>
        <p className="text-gray-500 text-sm mt-1">
          Find players who haven't been active recently and send a comeback bonus via push notification.
        </p>
      </div>

      {/* Results / errors */}
      {sendResult && (
        <div className="bg-green-950 border border-green-800 rounded-xl px-4 py-3 text-green-300 text-sm">
          Comeback bonus sent to {sendResult.sent} player{sendResult.sent !== 1 ? 's' : ''}.
          Recipients with an FCM token will receive a push notification.
        </div>
      )}
      {sendErr && (
        <div className="bg-red-950 border border-red-800 rounded-xl px-4 py-3 text-red-300 text-sm">
          {sendErr}
        </div>
      )}

      <RoleGate
        role="support"
        fallback={<p className="text-red-400 text-sm">Support role required.</p>}
      >
        {/* Query controls */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-white font-semibold">Find Inactive Players</h2>
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">
                Inactive for at least (days)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={threshold}
                onChange={e => setThreshold(Number(e.target.value))}
                className="bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm w-24 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">
                Max results
              </label>
              <select
                value={fetchLimit}
                onChange={e => setFetchLimit(Number(e.target.value))}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm outline-none"
              >
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={250}>250</option>
                <option value={500}>500</option>
              </select>
            </div>
            <button
              onClick={handleFetch}
              disabled={loading}
              className="px-5 py-2 bg-navy-600 hover:bg-navy-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              {loading ? 'Loading…' : 'Find Players'}
            </button>
          </div>
          {fetchErr && <p className="text-red-400 text-sm">{fetchErr}</p>}
          {hasFetched && (
            <p className="text-gray-500 text-xs">
              Found {totalCount ?? players.length} player{(totalCount ?? players.length) !== 1 ? 's' : ''} inactive for {threshold}+ days
              {totalCount !== null && totalCount > fetchLimit ? ` (showing first ${fetchLimit})` : ''}.
            </p>
          )}
        </div>

        {/* Player list */}
        {players.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            {/* List header */}
            <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-800 bg-gray-950">
              <input
                type="checkbox"
                checked={selected.size === players.length && players.length > 0}
                onChange={toggleAll}
                className="w-4 h-4 accent-navy-500 shrink-0"
              />
              <span className="text-gray-600 text-xs font-mono flex-1">PLAYER</span>
              <span className="text-gray-600 text-xs w-32 text-right shrink-0">LAST ACTIVE</span>
              <span className="text-gray-600 text-xs w-12 text-center shrink-0">FCM</span>
            </div>
            <div className="divide-y divide-gray-800 max-h-96 overflow-y-auto">
              {players.map(p => (
                <div
                  key={p.uid}
                  className={[
                    'flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-800/50 transition-colors',
                    selected.has(p.uid) ? 'bg-navy-950/30' : '',
                  ].join(' ')}
                  onClick={() => toggle(p.uid)}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(p.uid)}
                    onChange={() => toggle(p.uid)}
                    onClick={e => e.stopPropagation()}
                    className="w-4 h-4 accent-navy-500 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">
                      {p.displayName ?? '(no name)'}
                    </p>
                    <p className="text-gray-600 text-xs font-mono truncate">
                      {p.email ?? p.uid}
                    </p>
                  </div>
                  <p className="text-gray-500 text-xs w-32 text-right shrink-0">
                    {p.lastActiveAt
                      ? new Date(p.lastActiveAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })
                      : '—'}
                  </p>
                  <div className="w-12 flex justify-center shrink-0">
                    {p.fcmToken
                      ? <span className="text-green-500 text-xs">&#10003;</span>
                      : <span className="text-gray-700 text-xs">—</span>}
                  </div>
                </div>
              ))}
            </div>
            {/* Selection summary */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-gray-800 bg-gray-950 text-xs text-gray-500">
              <span>
                {selected.size} of {players.length} selected
                {selected.size > 0 && (
                  <> &middot; {eligibleCount} with FCM token
                    {noTokenCount > 0 && (
                      <span className="text-amber-600"> ({noTokenCount} will receive currency but no push)</span>
                    )}
                  </>
                )}
              </span>
              {selected.size > 0 && (
                <button
                  onClick={() => setSelected(new Set())}
                  className="text-gray-600 hover:text-gray-400 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bonus configuration */}
        {hasFetched && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-white font-semibold">Comeback Bonus</h2>

            {/* Currency amounts */}
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">Currency Amounts (0 = skip)</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {BONUS_CURRENCIES.map(c => (
                  <div key={c.key}>
                    <label className="text-gray-500 text-xs mb-1 block">{c.label}</label>
                    <input
                      type="number"
                      min={0}
                      max={c.cap}
                      value={bonus[c.key] ?? 0}
                      onChange={e => setBonus(prev => ({ ...prev, [c.key]: Number(e.target.value) }))}
                      className="w-full bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition-colors"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Push message */}
            <div>
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">
                Push Notification Message
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={2}
                maxLength={200}
                className="w-full bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm outline-none resize-none transition-colors"
              />
              <p className="text-gray-600 text-xs mt-1 text-right">{message.length}/200</p>
            </div>

            <button
              onClick={() => setConfirmOpen(true)}
              disabled={!canSend}
              className="px-6 py-2.5 bg-navy-600 hover:bg-navy-500 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Send to {selected.size} Player{selected.size !== 1 ? 's' : ''}
            </button>
            {!hasNonZeroBonus && selected.size > 0 && (
              <p className="text-amber-600 text-xs">Set at least one currency amount &gt; 0.</p>
            )}
          </div>
        )}
      </RoleGate>

      {/* Confirm modal */}
      <ConfirmModal
        open={confirmOpen}
        title={`Send Comeback Bonus to ${selected.size} Player${selected.size !== 1 ? 's' : ''}`}
        confirmLabel="Send"
        onConfirm={handleConfirm}
        onClose={() => setConfirmOpen(false)}
      >
        <div className="mb-3 space-y-2 text-sm text-gray-300">
          <p>
            <span className="text-gray-500">Recipients:</span>{' '}
            {selected.size} selected ({eligibleCount} will receive push notification)
          </p>
          <p>
            <span className="text-gray-500">Currencies:</span>{' '}
            {BONUS_CURRENCIES.filter(c => (bonus[c.key] ?? 0) > 0)
              .map(c => `${bonus[c.key]} ${c.label}`)
              .join(', ') || '—'}
          </p>
          <p>
            <span className="text-gray-500">Message:</span>{' '}
            <span className="italic">&ldquo;{message}&rdquo;</span>
          </p>
        </div>
      </ConfirmModal>
    </div>
  );
}
