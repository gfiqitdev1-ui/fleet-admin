import { useState } from 'react';
import type { AuditEntry } from '../hooks/useAuditLog';
import { DiffViewer } from './DiffViewer';

const ACTION_COLORS: Record<string, string> = {
  setFeatureFlag:    'text-blue-400',
  setCampaignConfig: 'text-purple-400',
  setEconomyConfig:  'text-yellow-400',
  rollbackConfig:    'text-orange-400',
  banPlayer:         'text-red-400',
  unbanPlayer:       'text-green-400',
  advancePlayerLevel:'text-cyan-400',
  grantCurrency:     'text-emerald-400',
  resetPlayerLevel:  'text-amber-400',
  setAdminRole:      'text-pink-400',
  sendComebackBonus: 'text-teal-400',
};

function formatTs(ts: { seconds: number } | null): string {
  if (!ts) return '—';
  return new Date(ts.seconds * 1000).toLocaleString();
}

export function AuditEntryRow({ entry }: { entry: AuditEntry }) {
  const [expanded, setExpanded] = useState(false);
  const actionColor = ACTION_COLORS[entry.action] ?? 'text-gray-300';

  return (
    <div className="border-b border-gray-800 last:border-0">
      <button
        className="w-full text-left px-4 py-3 hover:bg-gray-800/50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex items-center gap-3">
          <span className={`text-xs font-mono font-semibold w-48 shrink-0 ${actionColor}`}>
            {entry.action}
          </span>
          <span className="text-gray-400 text-xs truncate flex-1">
            {entry.target ?? '—'}
          </span>
          <span className="text-gray-600 text-xs shrink-0">
            {entry.actorEmail ?? entry.actorUid?.slice(0, 8)}
          </span>
          <span className="text-gray-700 text-xs shrink-0 w-36 text-right">
            {formatTs(entry.ts)}
          </span>
          <span className="text-gray-700 text-xs w-4">{expanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 bg-gray-900/50">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-gray-600">Actor:</span>{' '}
              <span className="text-gray-300">{entry.actorEmail ?? entry.actorUid}</span>
              <span className="text-gray-600 ml-2">({entry.actorRole})</span>
            </div>
            <div>
              <span className="text-gray-600">IP:</span>{' '}
              <span className="text-gray-400">{entry.ip ?? '—'}</span>
            </div>
          </div>
          <div className="text-xs">
            <span className="text-gray-600">Reason:</span>{' '}
            <span className="text-gray-300 italic">{entry.reason}</span>
          </div>
          {(entry.before !== null || entry.after !== null) && (
            <DiffViewer before={entry.before} after={entry.after} />
          )}
        </div>
      )}
    </div>
  );
}
