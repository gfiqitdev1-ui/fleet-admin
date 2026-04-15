import { useEffect, useState } from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { useAuditLog } from '../hooks/useAuditLog';
import { AuditEntryRow } from '../components/AuditEntryRow';

const ACTION_OPTIONS = [
  '', 'setFeatureFlag', 'setCampaignConfig', 'setEconomyConfig', 'rollbackConfig',
  'banPlayer', 'unbanPlayer', 'advancePlayerLevel', 'grantCurrency',
  'resetPlayerLevel', 'setAdminRole', 'sendComebackBonus',
];

export function Audit() {
  useAdminGuard();
  const { entries, loading, error, hasMore, fetch, loadMore } = useAuditLog();
  const [actionFilter, setActionFilter] = useState('');
  const [actorFilter,  setActorFilter]  = useState('');

  useEffect(() => {
    fetch({ action: actionFilter || undefined, actorUid: actorFilter || undefined });
  }, [actionFilter, actorFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Audit Log</h1>
        <p className="text-gray-500 text-sm mt-1">Every admin mutation, newest first.</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <select
          value={actionFilter}
          onChange={e => setActionFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-navy-500"
        >
          {ACTION_OPTIONS.map(a => (
            <option key={a} value={a}>{a || 'All actions'}</option>
          ))}
        </select>
        <input
          value={actorFilter}
          onChange={e => setActorFilter(e.target.value)}
          placeholder="Filter by actor UID…"
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-navy-500 w-64"
        />
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-800 bg-gray-950">
          <span className="text-gray-600 text-xs font-mono w-48 shrink-0">ACTION</span>
          <span className="text-gray-600 text-xs flex-1">TARGET</span>
          <span className="text-gray-600 text-xs shrink-0">ACTOR</span>
          <span className="text-gray-600 text-xs w-36 text-right shrink-0">TIMESTAMP</span>
          <span className="w-4" />
        </div>

        {loading && entries.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-8">No audit entries found.</p>
        ) : (
          entries.map(entry => <AuditEntryRow key={entry.id} entry={entry} />)
        )}
      </div>

      {hasMore && (
        <button
          onClick={() => loadMore({ action: actionFilter || undefined, actorUid: actorFilter || undefined })}
          disabled={loading}
          className="px-5 py-2 text-sm text-navy-400 hover:text-white border border-navy-800 hover:border-navy-500 rounded-xl transition-colors disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </div>
  );
}
