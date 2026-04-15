import React, { useState } from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { RoleGate } from '../auth/RoleGate';
import { useFeatureFlags, FLAG_DESCRIPTIONS } from '../hooks/useFeatureFlags';
import { ConfirmModal } from '../components/ConfirmModal';
import { setFeatureFlag } from '../api/flags';

export function Flags() {
  useAdminGuard();
  const { data, loading, error } = useFeatureFlags();
  const [pending, setPending] = useState<{ key: string; value: boolean } | null>(null);
  const [saving,  setSaving]  = useState<string | null>(null);

  async function handleToggle(key: string, newValue: boolean) {
    // owner/content can toggle — show ConfirmModal
    setPending({ key, value: newValue });
  }

  async function handleConfirm(reason: string) {
    if (!pending) return;
    setSaving(pending.key);
    try {
      await setFeatureFlag(pending.key, pending.value, reason);
      setPending(null);
    } finally {
      setSaving(null);
    }
  }

  if (loading) return <PageShell title="Feature Flags"><LoadingSpinner /></PageShell>;
  if (error)   return <PageShell title="Feature Flags"><ErrorBanner message={error} /></PageShell>;
  if (!data)   return null;

  const sortedFlags = Object.entries(data.flags).sort(([a], [b]) => a.localeCompare(b));

  return (
    <PageShell title="Feature Flags" subtitle={`v${data.version} · last edited by ${data.updatedByEmail ?? '—'}`}>
      <ConfirmModal
        open={!!pending}
        title={pending ? `${pending.value ? 'Enable' : 'Disable'} ${pending.key}` : ''}
        description={pending ? FLAG_DESCRIPTIONS[pending.key] : undefined}
        confirmLabel={pending?.value ? 'Enable' : 'Disable'}
        danger={!pending?.value}
        onConfirm={handleConfirm}
        onClose={() => setPending(null)}
      />

      <RoleGate role="content" fallback={<p className="text-gray-500 text-sm">Read-only — your role cannot edit flags.</p>}>
        <div className="space-y-2">
          {sortedFlags.map(([key, value]) => (
            <FlagRow
              key={key}
              flagKey={key}
              value={value}
              saving={saving === key}
              onToggle={handleToggle}
            />
          ))}
        </div>
      </RoleGate>
    </PageShell>
  );
}

function FlagRow({
  flagKey, value, saving, onToggle,
}: {
  flagKey: string;
  value:   boolean;
  saving:  boolean;
  onToggle: (key: string, newValue: boolean) => void;
}) {
  const desc = FLAG_DESCRIPTIONS[flagKey];
  return (
    <div className="flex items-start gap-4 bg-gray-900 border border-gray-800 rounded-xl px-5 py-4">
      <button
        onClick={() => onToggle(flagKey, !value)}
        disabled={saving}
        className={[
          'relative w-11 h-6 shrink-0 rounded-full transition-colors mt-0.5',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-500',
          value  ? 'bg-navy-600' : 'bg-gray-700',
          saving ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
        aria-checked={value}
        role="switch"
      >
        <span className={[
          'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
          value ? 'translate-x-5' : 'translate-x-0',
        ].join(' ')} />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-mono font-medium">{flagKey}</p>
        {desc && <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{desc}</p>}
      </div>
      <span className={`text-xs font-semibold shrink-0 mt-0.5 ${value ? 'text-green-400' : 'text-gray-600'}`}>
        {value ? 'ON' : 'OFF'}
      </span>
    </div>
  );
}

// ── Shared layout helpers ──────────────────────────────────────────────────────

function PageShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function LoadingSpinner() {
  return <p className="text-gray-500 text-sm">Loading…</p>;
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="bg-red-950 border border-red-800 rounded-xl px-4 py-3 text-red-300 text-sm">
      {message}
    </div>
  );
}
